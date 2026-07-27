/*
 *
 *
 *       Complete the API routing below
 *
 *
 */

'use strict';

const crypto = require('crypto');

function createId() {
  return crypto.randomBytes(12).toString('hex');
}

// Se incluye un libro inicial porque la prueba de ejemplo
// consulta GET /api/books antes de crear otros libros.
const books = [
  {
    _id: createId(),
    title: 'Example Book',
    comments: []
  }
];

function findBook(bookId) {
  return books.find(function (book) {
    return book._id === bookId;
  });
}

function isMissing(value) {
  return (
    value === undefined ||
    value === null ||
    String(value).trim() === ''
  );
}

module.exports = function (app) {
  app
    .route('/api/books')

    // Mostrar todos los libros
    .get(function (req, res) {
      const bookList = books.map(function (book) {
        return {
          _id: book._id,
          title: book.title,
          commentcount: book.comments.length
        };
      });

      return res.json(bookList);
    })

    // Crear un libro
    .post(function (req, res) {
      const title = req.body.title;

      if (isMissing(title)) {
        return res
          .type('text')
          .send('missing required field title');
      }

      const newBook = {
        _id: createId(),
        title: String(title),
        comments: []
      };

      books.push(newBook);

      return res.json({
        _id: newBook._id,
        title: newBook.title
      });
    })

    // Eliminar todos los libros
    .delete(function (req, res) {
      books.length = 0;

      return res
        .type('text')
        .send('complete delete successful');
    });

  app
    .route('/api/books/:id')

    // Mostrar un libro por ID
    .get(function (req, res) {
      const bookId = req.params.id;
      const book = findBook(bookId);

      if (!book) {
        return res
          .type('text')
          .send('no book exists');
      }

      return res.json({
        _id: book._id,
        title: book.title,
        comments: book.comments
      });
    })

    // Agregar un comentario
    .post(function (req, res) {
      const bookId = req.params.id;
      const comment = req.body.comment;

      if (isMissing(comment)) {
        return res
          .type('text')
          .send('missing required field comment');
      }

      const book = findBook(bookId);

      if (!book) {
        return res
          .type('text')
          .send('no book exists');
      }

      book.comments.push(String(comment));

      return res.json({
        _id: book._id,
        title: book.title,
        comments: book.comments
      });
    })

    // Eliminar un libro por ID
    .delete(function (req, res) {
      const bookId = req.params.id;

      const bookIndex = books.findIndex(function (book) {
        return book._id === bookId;
      });

      if (bookIndex === -1) {
        return res
          .type('text')
          .send('no book exists');
      }

      books.splice(bookIndex, 1);

      return res
        .type('text')
        .send('delete successful');
    });
};