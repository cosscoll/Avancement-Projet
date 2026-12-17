-- CONTROL Cloud. Lecture du catalogue uniquement, sans données utilisateur.
WITH expected(name, expected_policies) AS (
 VALUES ('control_audit_events',2), ('control_connections',4),
 ('control_items',4), ('control_preferences',4),
 ('control_profiles',4), ('control_projects',4)
), checks AS (
 SELECT e.name, c.oid IS NOT NULL AS present, coalesce(c.relrowsecurity,false) AS rls,
 coalesce(has_table_privilege('anon', c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
 OR has_any_column_privilege('anon', c.oid,'SELECT,INSERT,UPDATE'),true) AS anonymous_access,
 e.expected_policies, count(p.policyname) AS policies,
 bool_and(p.roles = array['authenticated']::name[]
 AND (p.cmd IN ('SELECT','UPDATE','DELETE','INSERT'))
 AND (p.cmd='INSERT' OR coalesce(p.qual LIKE '%auth.uid()%',false))
 AND (p.cmd IN ('SELECT','DELETE') OR coalesce(p.with_check LIKE '%auth.uid()%',false))) AS identity_checks
 FROM expected e LEFT JOIN pg_class c ON c.relname=e.name AND c.relnamespace='public'::regnamespace AND c.relkind='r'
 LEFT JOIN pg_policies p ON p.schemaname='public' AND p.tablename=e.name
 GROUP BY e.name,e.expected_policies,c.oid,c.relrowsecurity
)
SELECT *, coalesce(present AND rls AND NOT anonymous_access AND policies=expected_policies AND identity_checks,false) AS structural_check
FROM checks ORDER BY name;
