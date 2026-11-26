// URL d'une question non enregistrée
module.exports = (query, display = 'table') => '/question#' + Buffer.from(JSON.stringify({ dataset_query: { database: 1, type: 'query', query }, display, visualization_settings: {} })).toString('base64');
