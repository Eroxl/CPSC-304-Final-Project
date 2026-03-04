import express from 'express';

const PORT = 4000;

const app = express();

app.listen(PORT, (err) => {
  if (err) return console.error(err)

  console.log(`Started at http://localhost:${PORT}`)
});
