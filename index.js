const express = require('express');

const app = express();

const port = process.env.PORT || 3000;

app.get('/', (req, res) => {

  res.json({ message: 'Hello from GitHub Actions CI/CD!' });

});

app.get('/api/status', (req, res) => {

  res.json({ status: 'OK', timestamp: new Date() });

});

if (process.env.NODE_ENV !== 'test') {

  app.listen(port, () => {

    console.log(`Server running on port ${port}`);

  });

}

module.exports = app;
