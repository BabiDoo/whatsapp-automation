-- 1) Final flow execution state
select id, status, "currentStepOrder", "nextExecutionAt", "finishedAt"
from flow_executions
where "id" = 'acb27d98-ffcf-4d1a-8730-5b955857d92e';

-- 2) Send Queue last steps showing results
select q.id, q.status, fs."stepOrder", q.attempts, q."lastError", q."processedAt"
from send_queue q
left join flow_execution_steps es on es.id = q."flowExecutionStepId"
left join flow_steps fs on fs.id = es."flowStepId"
where q."flowExecutionId" = 'acb27d98-ffcf-4d1a-8730-5b955857d92e'
order by fs."stepOrder" asc;

-- 3) Anti-duplication check
select fs."stepOrder", count(*) as qtd
from send_queue q
join flow_execution_steps es on es.id = q."flowExecutionStepId"
join flow_steps fs on fs.id = es."flowStepId"
where q."flowExecutionId" = 'acb27d98-ffcf-4d1a-8730-5b955857d92e'
  and q.status = 'SENT'
group by fs."stepOrder"
order by fs."stepOrder";
