select q.id, q.status, fs."stepOrder", q."scheduledAt", q."processedAt", q.attempts, q."lastError"
from send_queue q
left join flow_execution_steps es on es.id = q."flowExecutionStepId"
left join flow_steps fs on fs.id = es."flowStepId"
where q."flowId" = '404cd10a-e585-47c5-bb2a-9a9bf8d4710c'
order by q."createdAt" asc;
