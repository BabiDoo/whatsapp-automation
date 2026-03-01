select id, status, "currentStepOrder", "nextExecutionAt", "finishedAt", "lastError"
from flow_executions
where "flowId" = '404cd10a-e585-47c5-bb2a-9a9bf8d4710c'
order by "createdAt" desc
limit 5;
