const path = require('path');
const express = require('express');
const apiRoutes = require('./routes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const frontendDir = path.resolve(__dirname, '..', 'frontend');

app.disable('x-powered-by');
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

app.use('/api', apiRoutes);
app.use('/api', notFound);

app.use(express.static(frontendDir));

app.get('/', (req, res) => {
  res.sendFile(path.join(frontendDir, 'pages', 'index.html'));
});

app.use(errorHandler);

module.exports = app;
