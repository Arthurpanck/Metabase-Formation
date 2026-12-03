-- Contrôle des nombres dits et affichés dans Avancé 03 (copie PostgreSQL de la base d'exemple, conteneur samplepg)
SELECT 'FROM+JOIN', count(*) FROM orders JOIN products ON orders.product_id = products.id;
SELECT 'WHERE rating>=4', count(*) FROM orders JOIN products ON orders.product_id = products.id WHERE products.rating >= 4;
SELECT 'GROUP BY', products.category, COUNT(*) AS commandes, round(SUM(orders.total)::numeric,2) AS chiffre_affaires
  FROM orders JOIN products ON orders.product_id = products.id WHERE products.rating >= 4
  GROUP BY products.category ORDER BY chiffre_affaires DESC;
SELECT 'HAVING>200000', count(*) FROM (SELECT products.category FROM orders JOIN products ON orders.product_id = products.id
  WHERE products.rating >= 4 GROUP BY products.category HAVING SUM(orders.total) > 200000) t;
SELECT 'ordre sans ORDER BY', string_agg(category, ',') FROM (SELECT products.category FROM orders JOIN products ON orders.product_id = products.id
  WHERE products.rating >= 4 GROUP BY products.category HAVING SUM(orders.total) > 200000) t;
WITH depenses AS (SELECT user_id, COUNT(*) AS commandes, SUM(total) AS depense FROM orders GROUP BY user_id),
moyenne AS (SELECT AVG(depense) AS depense_moyenne FROM depenses)
SELECT 'depenses', (SELECT count(*) FROM depenses), 'moyenne', (SELECT round(depense_moyenne::numeric,2) FROM moyenne),
  'final', (SELECT count(*) FROM depenses JOIN people ON depenses.user_id = people.id WHERE depenses.depense > (SELECT depense_moyenne FROM moyenne));
-- même résultat par sous-requêtes (animation « Avec des sous-requêtes »)
SELECT 'sous-requetes', count(*) FROM (SELECT user_id, SUM(total) AS depense FROM orders GROUP BY user_id
  HAVING SUM(total) > (SELECT AVG(depense) FROM (SELECT user_id, SUM(total) AS depense FROM orders GROUP BY user_id) AS t)) x;
-- l'alias dans WHERE doit échouer
SELECT products.category, SUM(orders.total) AS chiffre_affaires FROM orders JOIN products ON orders.product_id = products.id
  WHERE chiffre_affaires > 200000 GROUP BY products.category;
