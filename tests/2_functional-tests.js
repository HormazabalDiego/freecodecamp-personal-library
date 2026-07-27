/*
*
*
*       FILL IN EACH FUNCTIONAL TEST BELOW COMPLETELY
*       -----[Keep the tests in the same order!]-----
*       
*/

const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function () {
  let bookId;

  test('#example Test GET /api/books', function (done) {
    chai
      .request(server)
      .get('/api/books')
      .end(function (error, response) {
        assert.equal(response.status, 200);
        assert.isArray(response.body);
        done();
      });
  });

  suite(
    'Routing tests',
    function () {
      suite(
        'POST /api/books with title => create book object/expect book object',
        function () {
          test(
            'Test POST /api/books with title',
            function (done) {
              chai
                .request(server)
                .post('/api/books')
                .send({
                  title: 'Functional Test Book'
                })
                .end(function (error, response) {
                  assert.equal(response.status, 200);
                  assert.isObject(response.body);

                  assert.property(response.body, '_id');
                  assert.property(response.body, 'title');

                  assert.equal(
                    response.body.title,
                    'Functional Test Book'
                  );

                  bookId = response.body._id;

                  done();
                });
            }
          );

          test(
            'Test POST /api/books with no title given',
            function (done) {
              chai
                .request(server)
                .post('/api/books')
                .send({})
                .end(function (error, response) {
                  assert.equal(response.status, 200);

                  assert.equal(
                    response.text,
                    'missing required field title'
                  );

                  done();
                });
            }
          );
        }
      );

      suite(
        'GET /api/books => array of books',
        function () {
          test('Test GET /api/books', function (done) {
            chai
              .request(server)
              .get('/api/books')
              .end(function (error, response) {
                assert.equal(response.status, 200);
                assert.isArray(response.body);
                assert.isAtLeast(response.body.length, 1);

                response.body.forEach(function (book) {
                  assert.property(book, '_id');
                  assert.property(book, 'title');
                  assert.property(book, 'commentcount');
                });

                done();
              });
          });
        }
      );

      suite(
        'GET /api/books/[id] => book object with [id]',
        function () {
          test(
            'Test GET /api/books/[id] with id not in db',
            function (done) {
              chai
                .request(server)
                .get(
                  '/api/books/000000000000000000000000'
                )
                .end(function (error, response) {
                  assert.equal(response.status, 200);

                  assert.equal(
                    response.text,
                    'no book exists'
                  );

                  done();
                });
            }
          );

          test(
            'Test GET /api/books/[id] with valid id in db',
            function (done) {
              chai
                .request(server)
                .get(`/api/books/${bookId}`)
                .end(function (error, response) {
                  assert.equal(response.status, 200);
                  assert.isObject(response.body);

                  assert.equal(
                    response.body._id,
                    bookId
                  );

                  assert.equal(
                    response.body.title,
                    'Functional Test Book'
                  );

                  assert.isArray(
                    response.body.comments
                  );

                  done();
                });
            }
          );
        }
      );

      suite(
        'POST /api/books/[id] => add comment/expect book object with id',
        function () {
          test(
            'Test POST /api/books/[id] with comment',
            function (done) {
              chai
                .request(server)
                .post(`/api/books/${bookId}`)
                .send({
                  comment: 'Functional test comment'
                })
                .end(function (error, response) {
                  assert.equal(response.status, 200);

                  assert.equal(
                    response.body._id,
                    bookId
                  );

                  assert.isArray(
                    response.body.comments
                  );

                  assert.include(
                    response.body.comments,
                    'Functional test comment'
                  );

                  done();
                });
            }
          );

          test(
            'Test POST /api/books/[id] without comment field',
            function (done) {
              chai
                .request(server)
                .post(`/api/books/${bookId}`)
                .send({})
                .end(function (error, response) {
                  assert.equal(response.status, 200);

                  assert.equal(
                    response.text,
                    'missing required field comment'
                  );

                  done();
                });
            }
          );

          test(
            'Test POST /api/books/[id] with comment, id not in db',
            function (done) {
              chai
                .request(server)
                .post(
                  '/api/books/111111111111111111111111'
                )
                .send({
                  comment: 'Comment for missing book'
                })
                .end(function (error, response) {
                  assert.equal(response.status, 200);

                  assert.equal(
                    response.text,
                    'no book exists'
                  );

                  done();
                });
            }
          );
        }
      );

      suite(
        'DELETE /api/books/[id] => delete book object id',
        function () {
          test(
            'Test DELETE /api/books/[id] with valid id in db',
            function (done) {
              chai
                .request(server)
                .post('/api/books')
                .send({
                  title: 'Book to Delete'
                })
                .end(function (
                  createError,
                  createResponse
                ) {
                  const deleteId =
                    createResponse.body._id;

                  chai
                    .request(server)
                    .delete(
                      `/api/books/${deleteId}`
                    )
                    .end(function (
                      deleteError,
                      deleteResponse
                    ) {
                      assert.equal(
                        deleteResponse.status,
                        200
                      );

                      assert.equal(
                        deleteResponse.text,
                        'delete successful'
                      );

                      done();
                    });
                });
            }
          );

          test(
            'Test DELETE /api/books/[id] with id not in db',
            function (done) {
              chai
                .request(server)
                .delete(
                  '/api/books/222222222222222222222222'
                )
                .end(function (error, response) {
                  assert.equal(response.status, 200);

                  assert.equal(
                    response.text,
                    'no book exists'
                  );

                  done();
                });
            }
          );
        }
      );
    }
  );
});