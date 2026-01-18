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
   * Routes a new request to the appropriate department and assigns initial handler
   */
  static async routeRequest(requestId) {
    try {
      const request = await Request.findByPk(requestId, {
        include: [User, Department, RequestType]
      });

      if (!request) {
        throw new Error('Request not found');
      }

      // Determine responsible roles based on request type
      const responsibleRoles = this.getResponsibleRoles(request);

      // Find available handlers for this request type
      const handlers = await this.findAvailableHandlers(responsibleRoles, request.department_id);

      if (handlers.length === 0) {
        // Escalate to admin if no handlers available
        await this.escalateToAdmin(request, 'No handlers available for this request type');
        return;
      }

      // Assign to the first available handler (can be load-balanced later)
      const assignedHandler = handlers[0];

      await request.update({
        assigned_to: assignedHandler.id,
        status: 'in_progress'
      });

      // Notify the assigned handler
      await createNotificationForUser({
        userId: assignedHandler.id,
        title: "New Request Assigned",
        message: `You have been assigned a new ${request.RequestType?.name || request.custom_type_name} request from ${request.User.name}`,
        type: "request_assigned",
        link: `/requests/${request.id}`,
        metadata: {
          requestId: request.id,
          studentId: request.user_id,
          priority: request.priority
        }
      });

      // Notify the student
      await createNotificationForUser({
        userId: request.user_id,
        title: "Request Assigned",
        message: `Your ${request.RequestType?.name || request.custom_type_name} request has been assigned to ${assignedHandler.name}`,
        type: "request_status_change",
        link: `/requests/${request.id}`,
        metadata: {
          requestId: request.id,
          assignedTo: assignedHandler.id,
          status: 'in_progress'
        }
      });

      return { success: true, assignedTo: assignedHandler };

    } catch (error) {
      console.error('Workflow routing error:', error);
      throw error;
    }
  }

  /**
   * Determines which roles should handle a specific request type
   */
  static getResponsibleRoles(request) {
    const requestType = (request.RequestType?.name || request.custom_type_name || '').toLowerCase();

    // Check predefined routing
    for (const [key, roles] of Object.entries(DEPARTMENT_ROUTING)) {
      if (requestType.includes(key)) {
        return roles;
      }
    }

    // Fallback to department head for department-specific requests
    if (request.department_id) {
      return [ROLES.DEPARTMENT_COORDINATOR, ROLES.ADMIN];
    }

    // Ultimate fallback to admin
    return [ROLES.ADMIN];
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
   * Handles request approval workflow
   */
  static async handleApproval(request, approvedBy) {
    // Check if this request requires multi-level approval
    const workflow = APPROVAL_WORKFLOWS[request.RequestType?.name?.toLowerCase()];

    if (workflow && workflow.steps.length > 1) {
      // Multi-step approval required
      await this.processMultiStepApproval(request, approvedBy);
    } else {
      // Single-step approval - mark as ready for completion
      await request.update({ status: 'ready_for_pickup' });

      // Notify student
      await createNotificationForUser({
        userId: request.user_id,
        title: "Request Approved",
        message: `Your ${request.RequestType?.name || request.custom_type_name} request has been approved`,
        type: "request_status_change",
        link: `/requests/${request.id}`,
        metadata: { requestId: request.id, status: 'ready_for_pickup' }
      });
    }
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
