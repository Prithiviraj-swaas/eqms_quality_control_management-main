/**
 * Function Name: function
 * Classification : Confidential
 * Description: Function to function
 * Created Date: 14-08-2025
 * Author: Aravind Sekar
 */
import workflowActionConstants from '../constants/workflow-action-constants.js';
import numbers from '../constants/number-constants.js';
const {
  OWNER_TYPE: { REVIEWER, APPROVER,CREATOR },
  EXECUTION_TYPE: { PARALLEL }
} = workflowActionConstants;
/**
 * Generates status mapping array based on workflow transitions and their owner slugs
 * @param {Array} workflowTransitions - Array of workflow transitions from project instance
 * @param {number} memberRole - Role ID for member
 * @param {number} headRole - Role ID for head
 * @returns {Array} Status mapping array with transition IDs and role IDs
 */
export const generateStatusMapping = (
  workflowTransitions,
  creatorRole,
  reviewerRole,
  headRole,
  excludeApprover = true
) => {
  // Conditionally filter based on flag
  const transitions = excludeApprover
    ? workflowTransitions.filter(transition => transition.transition_owner_type_slug !== APPROVER)
    : workflowTransitions;
  const roleMap = {
    [CREATOR]: creatorRole,
    [REVIEWER]: reviewerRole,
    [APPROVER]: headRole,
  };
  return transitions.map(transition => ({
    status_transition_id: transition.status_transition_id,
    role_id: roleMap[transition.transition_owner_type_slug] || creatorRole
  }));
};

export function createTaskPayload({
  projectInstanceId,
  parentTaskId,
  taskName,
  hasSubtask = numbers.ZERO,
  departmentId,
  taskDataEntries = [],
  workflowTransitions = [],
  creatorRole,
  headRole,
  reviewerRole,
  dynamicStatusMapping,
  taskUrl
}) {
  let statusMapping;
  if (dynamicStatusMapping) {
    statusMapping = generateStatusMapping(
      workflowTransitions,
      creatorRole,
      reviewerRole,
      headRole,
      false
    );
  }
  let formattedDepartmentId;

  if (departmentId) {
    formattedDepartmentId = Array.isArray(departmentId) ? departmentId : [departmentId];
  } else {
    formattedDepartmentId = undefined;
  }

  return {
    project_instance_id: projectInstanceId,
    parent_task_id: parentTaskId,
    task_execution_type: PARALLEL,
    status_mapping: statusMapping,
    tasks: [
      {
        task_name: taskName,
        department_id:formattedDepartmentId,
        has_subtask: hasSubtask,
        task_data:taskDataEntries ,
        task_url: taskUrl ?? undefined
      }
    ]
  };
}

export const extractParentTaskId = data => {
  let parentTaskId = null;
  let fallbackTaskId = null;

  for (const project of data) {
    project.task_group_assignments
      ?.flatMap(group => group.tasks || [])
      .find(task => {
        if (task?.parent_task_id !== null) {
          parentTaskId = task.parent_task_id;
          return true;
        }
        if (fallbackTaskId === null && task?.parent_task_id === null) {
          fallbackTaskId = task.task_id;
        }
        return false;
      });

    if (parentTaskId !== null) break;
  }

  return parentTaskId ?? fallbackTaskId;
};

export default createTaskPayload;
