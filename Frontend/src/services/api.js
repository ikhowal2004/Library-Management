const BASE_URL = "http://localhost:4000/api";

export const loginUser = async (data) => {
  const res = await fetch(`${BASE_URL}/user/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json(); 
};

export const getBooks = async () => {
  const res = await fetch(`${BASE_URL}/books`);
  return res.json();
};

export const deleteBook = async (id) => {
  const res = await fetch(`${BASE_URL}/books/${id}`, {
    method: "DELETE",
  });
  return res.json();
};

export const rentBook = async (bookId, userId) => {
  const res = await fetch(`${BASE_URL}/rent/${bookId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId })
  });
  return res.json();
};

export const addBook = async (book) => {
  const res = await fetch("http://localhost:4000/api/books", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(book),
  });
  return res.json();
};
export const updateBook = async (id, book) => {
  const res = await fetch(`http://localhost:4000/api/books/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(book),
  });
  return res.json();
};
export const getUserRentedBooks = async (userId) => {
  const res = await fetch(`http://localhost:4000/api/rent/rented-books/${userId}`);
  return res.json();
};

export const returnBook = async (rentId, userId) => {
  const res = await fetch(
    `http://localhost:4000/api/rent/return/${rentId}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId })
    }
  );
  return res.json();
};
export const getRentRecords = async () => {
  const res = await fetch("http://localhost:4000/api/rent/records");
  return res.json();
};
export const getMembers = async () => {
  const res = await fetch("http://localhost:4000/api/user");
  return res.json();
};
export const sendOtp = async (email) => {
  const res = await fetch("http://localhost:4000/api/user/forgot-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email })
  });
  return res.json();
};

export const resetPassword = async (data) => {
  const res = await fetch("http://localhost:4000/api/user/reset-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return res.json();
};



