// 🎯 Advanced Workflow Engine for DMU Service Hub
// Routes requests to appropriate departments and manages approval processes

import { ROLES, DEPARTMENT_ROUTING, APPROVAL_WORKFLOWS, REQUEST_CATEGORIES } from "../config/roles.js";
import Request from "../models/Request.js";
import RequestType from "../models/RequestType.js";
import User from "../models/User.js";
import Department from "../models/Department.js";
import { createNotificationForUser } from "./notificationService.js";

export class WorkflowEngine {
  /**
   * Routes request through multi-role workflow
   */
  static async routeRequest(requestId) {
    try {
      const request = await Request.findByPk(requestId, {
        include: [User, Department, RequestType]
      });

      if (!request) {
        throw new Error('Request not found');
      }

      // Get the workflow roles for this request type
      const workflowRoles = this.getResponsibleRoles(request);
      
      // Initialize workflow tracking
      await request.update({
        workflow_roles: workflowRoles,
        current_workflow_step: 0,
        workflow_history: []
      });

      // Start with the first role in the workflow
      await this.assignToNextRole(request, workflowRoles[0]);

      return { success: true, workflow: workflowRoles };

    } catch (error) {
      console.error('Workflow routing error:', error);
      throw error;
    }
  }

  /**
   * Determines which roles should handle a specific request type with multi-role workflow
   */
  static getResponsibleRoles(request) {
    const requestType = (request.RequestType?.name || request.custom_type_name || '').toLowerCase();

    // Multi-role workflows for complex requests
    const multiRoleWorkflows = {
      'transcript': ['registrar', 'finance_officer', 'registrar'], // Academic → Payment → Document prep
      'certificate': ['registrar', 'finance_officer', 'registrar'], // Academic → Payment → Document prep
      'diploma': ['registrar', 'department_head', 'finance_officer', 'registrar'], // Academic → Dept approval → Payment → Document prep
      'letter': ['student_affairs', 'registrar'], // Student services → Academic verification
      'recommendation': ['department_head', 'registrar'], // Dept approval → Academic records
      'enrollment': ['registrar', 'finance_officer', 'student_affairs'], // Academic → Payment → Student services
      'graduation': ['registrar', 'department_head', 'finance_officer'], // Academic → Dept verification → Payment
    };

    // Check for multi-role workflows
    for (const [key, roles] of Object.entries(multiRoleWorkflows)) {
      if (requestType.includes(key)) {
        return roles;
      }
    }

    // Check predefined routing for single-role workflows
    for (const [key, roles] of Object.entries(DEPARTMENT_ROUTING)) {
      if (requestType.includes(key)) {
        return roles;
      }
    }

    // Fallback to department head for department-specific requests
    if (request.department_id) {
      return ['department_head', 'registrar'];
    }

    // Ultimate fallback to admin
    return ['admin'];
  }

  /**
   * Assigns request to the next role in the workflow
   */
  static async assignToNextRole(request, targetRole, completedBy = null) {
    try {
      // Find available handlers for the target role
      const handlers = await User.findAll({
        where: { role: targetRole },
        order: [['createdAt', 'ASC']]
      });

      if (handlers.length === 0) {
        await this.escalateToAdmin(request, `No ${targetRole} available for workflow step`);
        return;
      }

      const assignedHandler = handlers[0];
      const currentStep = request.current_workflow_step || 0;
      const workflowRoles = request.workflow_roles || [];

      // Update workflow history
      const workflowHistory = request.workflow_history || [];
      if (completedBy) {
        workflowHistory.push({
          step: currentStep - 1,
          role: workflowRoles[currentStep - 1],
          completedBy: completedBy.id,
          completedAt: new Date(),
          action: 'completed'
        });
      }

      await request.update({
        assigned_to: assignedHandler.id,
        status: this.getStatusForRole(targetRole, request),
        current_workflow_step: currentStep,
        workflow_history: workflowHistory,
        notes: (request.notes || '') + `\n[WORKFLOW] Assigned to ${targetRole}: ${assignedHandler.name}`
      });

      // Notify the assigned handler
      await createNotificationForUser({
        userId: assignedHandler.id,
        title: `${this.getRoleDisplayName(targetRole)} Task Assigned`,
        message: `You have been assigned a ${request.RequestType?.name || request.custom_type_name} request for ${this.getRoleSpecificAction(targetRole, request)}`,
        type: "workflow_assigned",
        link: `/requests/${request.id}`,
        metadata: {
          requestId: request.id,
          workflowStep: currentStep,
          role: targetRole,
          totalSteps: workflowRoles.length
        }
      });

    } catch (error) {
      console.error('Error assigning to next role:', error);
      await this.escalateToAdmin(request, 'Error in workflow assignment');
    }
  }

  /**
   * Advances request to next role in workflow
   */
  static async advanceWorkflow(request, completedBy) {
    try {
      const workflowRoles = request.workflow_roles || [];
      const currentStep = request.current_workflow_step || 0;
      const nextStep = currentStep + 1;

      if (nextStep >= workflowRoles.length) {
        // Workflow complete
        await this.completeWorkflow(request, completedBy);
        return;
      }

      // Move to next role
      const nextRole = workflowRoles[nextStep];
      await request.update({ current_workflow_step: nextStep });
      await this.assignToNextRole(request, nextRole, completedBy);

    } catch (error) {
      console.error('Error advancing workflow:', error);
      await this.escalateToAdmin(request, 'Error advancing workflow');
    }
  }

  /**
   * Completes the entire workflow
   */
  static async completeWorkflow(request, completedBy) {
    try {
      // Generate pickup ID if not already generated
      let pickupId = request.pickup_id;
      if (!pickupId) {
        pickupId = await this.generatePickupId(request);
      }

      await request.update({
        status: 'ready_for_pickup',
        pickup_id: pickupId,
        workflow_completed: true,
        notes: (request.notes || '') + `\n[WORKFLOW COMPLETE] All roles completed. Pickup ID: ${pickupId}`
      });

      // Notify student
      await createNotificationForUser({
        userId: request.user_id,
        title: "Request Ready for Pickup",
        message: `Your ${request.RequestType?.name || request.custom_type_name} has completed all processing steps and is ready for pickup. Pickup ID: ${pickupId}`,
        type: "workflow_complete",
        link: `/requests/${request.id}`,
        metadata: { 
          requestId: request.id, 
          pickupId: pickupId,
          completedBy: completedBy.id
        }
      });

    } catch (error) {
      console.error('Error completing workflow:', error);
    }
  }

  /**
   * Gets appropriate status for each role
   */
  static getStatusForRole(role, request) {
    const roleStatusMap = {
      'registrar': 'academic_review',
      'finance_officer': 'payment_processing', 
      'department_head': 'department_approval',
      'student_affairs': 'student_services',
      'admin': 'admin_review'
    };
    return roleStatusMap[role] || 'in_progress';
  }

  /**
   * Gets role-specific action description
   */
  static getRoleSpecificAction(role, request) {
    const actionMap = {
      'registrar': 'academic verification and record processing',
      'finance_officer': 'payment verification and fee processing',
      'department_head': 'department approval and verification',
      'student_affairs': 'student services and support processing',
      'admin': 'administrative review and approval'
    };
    return actionMap[role] || 'processing';
  }

  /**
   * Gets display name for role
   */
  static getRoleDisplayName(role) {
    const displayNames = {
      'registrar': 'Academic Registrar',
      'finance_officer': 'Finance Officer',
      'department_head': 'Department Head',
      'student_affairs': 'Student Affairs',
      'admin': 'Administrator'
    };
    return displayNames[role] || role;
  }

  /**
   * Finds available handlers for the given roles and department
   */
  static async findAvailableHandlers(roles, departmentId) {
    const whereClause = {
      role: roles
    };

    // If department-specific, prefer handlers from that department
    // Note: This would require a department relationship in User model
    // For now, we'll find all users with the required roles

    const handlers = await User.findAll({
      where: whereClause,
      order: [['createdAt', 'ASC']] // Simple load balancing - assign to oldest user first
    });

    return handlers;
  }

  /**
   * Handles request status changes and triggers workflow actions
   */
  static async handleStatusChange(requestId, newStatus, changedBy) {
    const request = await Request.findByPk(requestId, {
      include: [User, RequestType, Department]
    });

    if (!request) return;

    // Handle specific status changes
    switch (newStatus) {
      case 'approved':
        await this.handleApproval(request, changedBy);
        break;

      case 'rejected':
        await this.handleRejection(request, changedBy);
        break;

      case 'completed':
        await this.handleCompletion(request, changedBy);
        break;

      case 'pending':
        // Request escalated or reopened
        await this.handleEscalation(request, changedBy);
        break;
    }
  }

  /**
   * Handles request approval workflow with integrated payment processing
   */
  static async handleApproval(request, approvedBy) {
    // Check if request requires payment
    if (request.payment_required && request.fee_amount > 0) {
      // Route to Finance Officer for payment processing
      await this.routeToFinanceOfficer(request, approvedBy);
    } else {
      // No payment required - proceed to completion
      await this.proceedToCompletion(request, approvedBy);
    }
  }

  /**
   * Routes approved request to Finance Officer for payment processing
   */
  static async routeToFinanceOfficer(request, approvedBy) {
    try {
      // Find available finance officers
      const financeOfficers = await User.findAll({
        where: { role: 'finance_officer' },
        order: [['createdAt', 'ASC']]
      });

      if (financeOfficers.length === 0) {
        // No finance officer available - escalate to admin
        await this.escalateToAdmin(request, 'No finance officer available for payment processing');
        return;
      }

      // Assign to finance officer
      const financeOfficer = financeOfficers[0];
      await request.update({
        assigned_to: financeOfficer.id,
        status: 'pending_payment',
        notes: (request.notes || '') + `\n[PAYMENT REQUIRED] Approved by ${approvedBy.name}, routed to Finance for payment processing`
      });

      // Notify finance officer
      await createNotificationForUser({
        userId: financeOfficer.id,
        title: "Payment Processing Required",
        message: `Request #${request.id} requires payment verification (${request.fee_amount} ETB) before completion`,
        type: "payment_required",
        link: `/requests/${request.id}`,
        metadata: {
          requestId: request.id,
          amount: request.fee_amount,
          studentId: request.user_id,
          approvedBy: approvedBy.id
        }
      });

      // Notify student about payment requirement
      await createNotificationForUser({
        userId: request.user_id,
        title: "Payment Required",
        message: `Your ${request.RequestType?.name || request.custom_type_name} request has been approved. Please complete payment of ${request.fee_amount} ETB to proceed.`,
        type: "payment_required",
        link: `/requests/${request.id}`,
        metadata: { requestId: request.id, amount: request.fee_amount }
      });

    } catch (error) {
      console.error('Error routing to finance officer:', error);
      await this.escalateToAdmin(request, 'Error in payment routing process');
    }
  }

  /**
   * Handles payment verification by Finance Officer
   */
  static async handlePaymentVerification(request, financeOfficer, paymentVerified = true) {
    try {
      if (paymentVerified) {
        // Generate pickup ID
        const pickupId = await this.generatePickupId(request);
        
        await request.update({
          status: 'ready_for_pickup',
          payment_status: 'verified',
          pickup_id: pickupId,
          notes: (request.notes || '') + `\n[PAYMENT VERIFIED] Payment verified by ${financeOfficer.name}. Pickup ID: ${pickupId}`
        });

        // Notify student with pickup ID
        await createNotificationForUser({
          userId: request.user_id,
          title: "Ready for Pickup",
          message: `Your ${request.RequestType?.name || request.custom_type_name} is ready for pickup. Pickup ID: ${pickupId}`,
          type: "ready_for_pickup",
          link: `/requests/${request.id}`,
          metadata: { 
            requestId: request.id, 
            pickupId: pickupId,
            status: 'ready_for_pickup'
          }
        });

        // Notify registrar or appropriate department for document preparation
        await this.notifyDocumentPreparation(request, pickupId);

      } else {
        // Payment verification failed
        await request.update({
          status: 'payment_failed',
          payment_status: 'failed',
          notes: (request.notes || '') + `\n[PAYMENT FAILED] Payment verification failed by ${financeOfficer.name}`
        });

        // Notify student of payment failure
        await createNotificationForUser({
          userId: request.user_id,
          title: "Payment Verification Failed",
          message: `Payment verification failed for your ${request.RequestType?.name || request.custom_type_name} request. Please contact finance office.`,
          type: "payment_failed",
          link: `/requests/${request.id}`,
          metadata: { requestId: request.id }
        });
      }

    } catch (error) {
      console.error('Error in payment verification:', error);
      await this.escalateToAdmin(request, 'Error in payment verification process');
    }
  }

  /**
   * Generates unique pickup ID for completed requests
   */
  static async generatePickupId(request) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    // Format: DMU-YYMMDD-XXXX (where XXXX is request ID padded)
    const pickupId = `DMU-${year}${month}${day}-${String(request.id).padStart(4, '0')}`;
    
    return pickupId;
  }

  /**
   * Notifies document preparation department (usually Registrar)
   */
  static async notifyDocumentPreparation(request, pickupId) {
    try {
      // Find registrar for document preparation
      const registrars = await User.findAll({
        where: { role: 'registrar' },
        order: [['createdAt', 'ASC']]
      });

      if (registrars.length > 0) {
        const registrar = registrars[0];
        
        await createNotificationForUser({
          userId: registrar.id,
          title: "Document Preparation Required",
          message: `Prepare ${request.RequestType?.name || request.custom_type_name} for ${request.User.name}. Pickup ID: ${pickupId}`,
          type: "document_preparation",
          link: `/requests/${request.id}`,
          metadata: {
            requestId: request.id,
            pickupId: pickupId,
            studentId: request.user_id,
            documentType: request.RequestType?.name || request.custom_type_name
          }
        });
      }
    } catch (error) {
      console.error('Error notifying document preparation:', error);
    }
  }

  /**
   * Proceeds to completion for requests without payment
   */
  static async proceedToCompletion(request, approvedBy) {
    // Generate pickup ID even for free requests
    const pickupId = await this.generatePickupId(request);
    
    await request.update({ 
      status: 'ready_for_pickup',
      pickup_id: pickupId,
      notes: (request.notes || '') + `\n[APPROVED] Approved by ${approvedBy.name}. Pickup ID: ${pickupId}`
    });

    // Notify student
    await createNotificationForUser({
      userId: request.user_id,
      title: "Ready for Pickup",
      message: `Your ${request.RequestType?.name || request.custom_type_name} is ready for pickup. Pickup ID: ${pickupId}`,
      type: "ready_for_pickup",
      link: `/requests/${request.id}`,
      metadata: { 
        requestId: request.id, 
        pickupId: pickupId,
        status: 'ready_for_pickup'
      }
    });

    // Notify document preparation
    await this.notifyDocumentPreparation(request, pickupId);
  }

  /**
   * Processes multi-step approval workflows
   */
  static async processMultiStepApproval(request, approvedBy) {
    // This would track approval steps and ensure all required approvals are obtained
    // For now, we'll implement a simple version

    const workflow = APPROVAL_WORKFLOWS[request.RequestType?.name?.toLowerCase()];
    if (!workflow) return;

    // Find next approver in the workflow
    const nextStep = workflow.steps.find(step =>
      step.role !== request.User.role // Simple logic - next different role
    );

    if (nextStep) {
      // Assign to next approver
      const nextApprovers = await this.findAvailableHandlers([nextStep.role], request.department_id);

      if (nextApprovers.length > 0) {
        await request.update({
          assigned_to: nextApprovers[0].id,
          status: 'pending_approval'
        });

        // Notify next approver
        await createNotificationForUser({
          userId: nextApprovers[0].id,
          title: "Approval Required",
          message: `A ${request.RequestType?.name || request.custom_type_name} request requires your approval`,
          type: "approval_required",
          link: `/requests/${request.id}`,
          metadata: { requestId: request.id, step: nextStep.action }
        });
      }
    }
  }

  /**
   * Handles request rejection
   */
  static async handleRejection(request, rejectedBy) {
    // Notify student of rejection
    await createNotificationForUser({
      userId: request.user_id,
      title: "Request Rejected",
      message: `Your ${request.RequestType?.name || request.custom_type_name} request has been rejected`,
      type: "request_status_change",
      link: `/requests/${request.id}`,
      metadata: { requestId: request.id, status: 'rejected' }
    });
  }

  /**
   * Handles request completion
   */
  static async handleCompletion(request, completedBy) {
    // Notify student of completion
    await createNotificationForUser({
      userId: request.user_id,
      title: "Request Completed",
      message: `Your ${request.RequestType?.name || request.custom_type_name} request has been completed`,
      type: "request_status_change",
      link: `/requests/${request.id}`,
      metadata: { requestId: request.id, status: 'completed' }
    });
  }

  /**
   * Escalates request to admin when no handlers are available
   */
  static async escalateToAdmin(request, reason) {
    const admins = await User.findAll({ where: { role: ROLES.ADMIN } });

    if (admins.length > 0) {
      await request.update({
        assigned_to: admins[0].id,
        status: 'escalated',
        notes: (request.notes || '') + `\n[ESCALATED] ${reason}`
      });

      // Notify admin
      await createNotificationForUser({
        userId: admins[0].id,
        title: "Request Escalated",
        message: `A ${request.RequestType?.name || request.custom_type_name} request has been escalated: ${reason}`,
        type: "request_escalated",
        link: `/requests/${request.id}`,
        metadata: { requestId: request.id, reason }
      });
    }
  }

  /**
   * Gets workflow statistics for dashboard
   */
  static async getWorkflowStats() {
    const stats = {
      totalRequests: 0,
      byStatus: {},
      byDepartment: {},
      byRole: {},
      averageResolutionTime: 0
    };

    // This would calculate various workflow statistics
    // Implementation depends on specific requirements

    return stats;
  }
}

export default WorkflowEngine;
