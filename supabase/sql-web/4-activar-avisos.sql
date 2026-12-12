-- PASO 4 · Conectar la base con la función de avisos (después de crear la función send-push).
-- Antes: Database → Extensions → activa pg_net y pg_cron.
-- Cambia los 2 valores entre comillas y Run. Se puede repetir.
do $$
declare
  v_url    text := 'https://TU-PROYECTO.supabase.co/functions/v1/send-push'; -- Settings → API → Project URL + /functions/v1/send-push
  v_secret text := 'PEGA-AQUI-EL-SECRETO-DE-LA-FUNCION';                      -- el mismo PUSH_WEBHOOK_SECRET de Edge Functions → Secrets
  v_id     uuid;
begin
  if v_url like '%TU-PROYECTO%' or v_secret like 'PEGA-AQUI%' then
    raise exception 'Cambia la URL y el secreto antes de ejecutar';
  end if;
  select id into v_id from vault.secrets where name = 'push_function_url';
  if v_id is null then perform vault.create_secret(v_url, 'push_function_url');
  else perform vault.update_secret(v_id, v_url); end if;
  select id into v_id from vault.secrets where name = 'push_webhook_secret';
  if v_id is null then perform vault.create_secret(v_secret, 'push_webhook_secret');
  else perform vault.update_secret(v_id, v_secret); end if;
end $$;

-- Cada minuto: reenvío de pedidos sin repartidor y reintentos de avisos
select cron.unschedule('dam-push-tick') where exists (select 1 from cron.job where jobname = 'dam-push-tick');
select cron.schedule('dam-push-tick', '* * * * *', 'select public.push_tick()');

-- Comprobación: las 3 filas deben decir true
select 'secreto url' as que, exists (select 1 from vault.secrets where name = 'push_function_url') as ok
union all select 'secreto función', exists (select 1 from vault.secrets where name = 'push_webhook_secret')
union all select 'cron cada minuto', exists (select 1 from cron.job where jobname = 'dam-push-tick');
