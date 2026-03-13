import { useEffect, useState } from "react";
import {
  AppLayout,
  ContentLayout,
  Header,
  Container,
  SpaceBetween,
  Button,
  Box,
  Grid,
  Input,
  Select,
  FormField,
  Modal
} from "@cloudscape-design/components";
import {
  getBooks,
  rentBook,
  getUserRentedBooks,
  returnBook
} from "../services/api";
import LogoutButton from "../components/LogoutButton";

export default function UserDashboard() {
  const [books, setBooks] = useState([]);
  const [rented, setRented] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [rentedSearchText, setRentedSearchText] = useState("");
  const [genreFilter, setGenreFilter] = useState({ value: "all", label: "All Genres" });
  const [authorFilter, setAuthorFilter] = useState({ value: "all", label: "All Authors" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Success modal states
  const [successModal, setSuccessModal] = useState({
    visible: false,
    title: "",
    message: ""
  });
  
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
      /* 🔥 Logout button always white (only header) */
      .user-dashboard-header button,
      .user-dashboard-header button span {
        color: white !important;
        background: transparent !important;
      }

      .user-dashboard-header button:hover,
      .user-dashboard-header button:hover span,
      .user-dashboard-header button:focus,
      .user-dashboard-header button:focus span,
      .user-dashboard-header button:active,
      .user-dashboard-header button:active span {
        color: white !important;
        background: transparent !important;
        box-shadow: none !important;
      }
    `;
    document.head.appendChild(style);

    return () => document.head.removeChild(style);
  }, []);

  const loadAll = async () => {
    if (!userId) {
      setError("No user ID found");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const allBooks = await getBooks();
      const myBooks = await getUserRentedBooks(userId);

      setBooks(Array.isArray(allBooks) ? allBooks : []);
      setRented(Array.isArray(myBooks) ? myBooks : []);
    } catch (err) {
      console.error("Error loading data:", err);
      setError(err.message || "Failed to load data");
      setBooks([]);
      setRented([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRent = async (bookId) => {
    try {
      await rentBook(bookId, userId);
      await loadAll();
      setSuccessModal({
        visible: true,
        title: "Book Rented Successfully! 📚",
        message: "The book has been added to your rented books collection."
      });
    } catch (error) {
      console.error("Error renting book:", error);
      alert("Failed to rent book. Please try again.");
    }
  };

  const handleReturn = async (rentId) => {
    console.log("🔄 Attempting to return book");
    console.log("📋 Rent ID:", rentId);
    console.log("👤 User ID:", userId);

    if (!rentId) {
      console.error("❌ No rentId provided");
      alert("Error: Rent ID is missing");
      return;
    }

    if (!userId) {
      console.error("❌ No userId found");
      alert("Error: User ID is missing");
      return;
    }

    try {
      console.log("📡 Calling returnBook API with rentId:", rentId);

      const result = await returnBook(rentId, userId);

      console.log("✅ Return API Response:", result);

      await loadAll();

      setSuccessModal({
        visible: true,
        title: "Book Returned Successfully! ✅",
        message: "Thank you for returning the book."
      });

    } catch (error) {
      console.error("❌ Error returning book:", error);
      alert(
        error?.message ||
        "Failed to return book. Please try again."
      );
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const genres = books && books.length > 0 
    ? [...new Set(books.map(b => b?.genre).filter(Boolean))]
    : [];
  const authors = books && books.length > 0
    ? [...new Set(books.map(b => b?.author).filter(Boolean))]
    : [];

  const genreOptions = [
    { value: "all", label: "All Genres" },
    ...genres.map(g => ({ value: g, label: g }))
  ];

  const authorOptions = [
    { value: "all", label: "All Authors" },
    ...authors.map(a => ({ value: a, label: a }))
  ];

  // 🔥 Check if user has already rented a book
  const isBookAlreadyRented = (bookId) => {
    return rented.some(item => item.bookId?._id === bookId);
  };

  const filteredBooks = Array.isArray(books) ? books.filter(book => {
    if (!book) return false;
    
    const matchesSearch = 
      book.title?.toLowerCase().includes(searchText.toLowerCase()) ||
      book.author?.toLowerCase().includes(searchText.toLowerCase()) ||
      book.genre?.toLowerCase().includes(searchText.toLowerCase());
    
    const matchesGenre = genreFilter.value === "all" || book.genre === genreFilter.value;
    const matchesAuthor = authorFilter.value === "all" || book.author === authorFilter.value;
    
    return matchesSearch && matchesGenre && matchesAuthor;
  }) : [];

  const filteredRented = Array.isArray(rented) ? rented.filter(item => {
    if (!item || !item.bookId) return false;

    return (
      item.bookId?.title?.toLowerCase().includes(rentedSearchText.toLowerCase()) ||
      item.bookId?.author?.toLowerCase().includes(rentedSearchText.toLowerCase())
    );
  }) : [];

  const clearFilters = () => {
    setSearchText("");
    setGenreFilter({ value: "all", label: "All Genres" });
    setAuthorFilter({ value: "all", label: "All Authors" });
  };

  return (
    <AppLayout
      toolsHide={true}
      navigationHide={true}
      content={
        <ContentLayout
          header={
            <div
              className="user-dashboard-header"
              style={{
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                width: "100vw",
                marginLeft: "calc(-50vw + 50%)",
                marginTop: "-32px",
                marginBottom: "20px",
                height: "72px",
                display: "flex",
                alignItems: "center",
                boxShadow: "0 4px 12px rgba(102, 126, 234, 0.3)"
              }}
            >
              {/* 🔥 FULL WIDTH FLEX */}
              <div
                style={{
                  width: "100%",
                  padding: "0 24px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between"
                }}
              >
                {/* LEFT CORNER */}
                <div
                  style={{
                    color: "white",
                    fontSize: "26px",
                    fontWeight: "700",
                    display: "flex",
                    alignItems: "center",
                    lineHeight: "1",
                    transform: "translateY(1px)",
                    gap: "10px",
                    textShadow: "0 2px 4px rgba(0,0,0,0.25)"
                  }}
                >
                  📖 User Dashboard
                </div>

                {/* RIGHT CORNER */}
                <LogoutButton />
              </div>
            </div>
          }
        >
          {loading ? (
            <Container>
              <Box textAlign="center" padding="xxl">
                <Box variant="h2">Loading...</Box>
              </Box>
            </Container>
          ) : error ? (
            <Container>
              <Box textAlign="center" padding="xxl">
                <Box variant="h2" color="text-status-error">
                  Error: {error}
                </Box>
                <Box padding={{ top: "s" }}>
                  <Button onClick={loadAll}>Retry</Button>
                </Box>
              </Box>
            </Container>
          ) : (
            <SpaceBetween size="l">
              {/* SEARCH AND FILTERS */}
              <Container header={<Header variant="h2">🔍 Search Books</Header>}>
                <SpaceBetween size="m">
                  <FormField label="Search">
                    <Input
                      value={searchText}
                      onChange={({ detail }) => setSearchText(detail.value)}
                      placeholder="Search by title, author, or genre..."
                      type="search"
                    />
                  </FormField>
                  
                  <Grid gridDefinition={[{ colspan: 5 }, { colspan: 5 }, { colspan: 2 }]}>
                    <FormField label="Genre">
                      <Select
                        selectedOption={genreFilter}
                        onChange={({ detail }) => setGenreFilter(detail.selectedOption)}
                        options={genreOptions}
                      />
                    </FormField>
                    
                    <FormField label="Author">
                      <Select
                        selectedOption={authorFilter}
                        onChange={({ detail }) => setAuthorFilter(detail.selectedOption)}
                        options={authorOptions}
                      />
                    </FormField>
                    
                    <Box margin={{ top: "xl" }}>
                      <Button onClick={clearFilters} fullWidth>
                        Clear Filters
                      </Button>
                    </Box>
                  </Grid>
                </SpaceBetween>
              </Container>

            {/* =========================
    AVAILABLE BOOKS
========================= */}
<Container
  header={
    <Header
      variant="h2"
      counter={`(${filteredBooks.length})`}
      description="Browse and rent available books"
    >
      📚 All Books
    </Header>
  }
>
  <div
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
      gap: "16px"
    }}
  >
    {filteredBooks.map((book) => {
      const alreadyRented = isBookAlreadyRented(book._id);

      return (
        <Container key={book._id}>
          <SpaceBetween size="m">
            <Box fontSize="heading-m" fontWeight="bold">
              {book.title}
            </Box>

            <Grid gridDefinition={[{ colspan: 7 }, { colspan: 5 }]}>
              <SpaceBetween size="s">
                <Box>
                  <Box variant="awsui-key-label">Author</Box>
                  <Box>{book.author}</Box>
                </Box>

                <Box>
                  <Box variant="awsui-key-label">Genre</Box>
                  <Box>{book.genre || "N/A"}</Box>
                </Box>

                <Box>
                  <Box variant="awsui-key-label">Published</Box>
                  <Box>
                    {book.publishedDate
                      ? new Date(book.publishedDate).toLocaleDateString("en-GB")
                      : "N/A"}
                  </Box>
                </Box>

                <Box>
                  <Box variant="awsui-key-label">Available Copies</Box>
                  <Box
                    style={{
                      color:
                        book.availableCopies > 0 ? "#037f0c" : "#d91515",
                      fontWeight: "bold"
                    }}
                  >
                    {book.availableCopies} /{" "}
                    {book.totalCopies || book.availableCopies}
                  </Box>
                </Box>
              </SpaceBetween>

              <Box textAlign="center">
                {book.image ? (
                  <img
                    src={book.image}
                    alt={book.title}
                    style={{
                      width: "120px",
                      height: "160px",
                      objectFit: "cover",
                      borderRadius: "6px",
                      border: "1px solid #e0e0e0",
                      maxWidth: "100%"
                    }}
                  />
                ) : (
                  <Box
                    style={{
                      width: "120px",
                      height: "160px",
                      background: "#f2f2f2",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: "6px"
                    }}
                  >
                    No Image
                  </Box>
                )}
              </Box>
            </Grid>

            <Button
              fullWidth
              disabled={book.availableCopies === 0 || alreadyRented}
              onClick={() => handleRent(book._id)}
            >
              {alreadyRented
                ? "Already Rented"
                : book.availableCopies === 0
                ? "Not Available"
                : "Rent Book"}
            </Button>
          </SpaceBetween>
        </Container>
      );
    })}
  </div>

  {filteredBooks.length === 0 && (
    <Box textAlign="center" padding="l">
      <b>No books found</b>
      <Box padding={{ top: "xs" }}>
        Try adjusting your search or filters
      </Box>
    </Box>
  )}
</Container>
{/* =========================
    MY RENTED BOOKS
========================= */}
<Container
  header={
    <Header
      variant="h2"
      counter={`(${filteredRented.length})`}
      description="Books currently rented by you"
    >
      📖 My Rented Books
    </Header>
  }
>
  <SpaceBetween size="m">
    <FormField label="Search">
      <Input
        value={rentedSearchText}
        onChange={({ detail }) => setRentedSearchText(detail.value)}
        placeholder="Search rented books..."
        type="search"
      />
    </FormField>

    {filteredRented.length > 0 ? (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "16px"
        }}
      >
        {filteredRented.map((item) => (
          <Container key={item._id}>
            <SpaceBetween size="m">
              <Box fontSize="heading-m" fontWeight="bold">
                {item.bookId?.title || "Unknown Book"}
              </Box>

              <Grid gridDefinition={[{ colspan: 7 }, { colspan: 5 }]}>
                <SpaceBetween size="s">
                  <Box>
                    <Box variant="awsui-key-label">Author</Box>
                    <Box>{item.bookId?.author || "N/A"}</Box>
                  </Box>

                  <Box>
                    <Box variant="awsui-key-label">Genre</Box>
                    <Box>{item.bookId?.genre || "N/A"}</Box>
                  </Box>

                  <Box>
                    <Box variant="awsui-key-label">Rented On</Box>
                    <Box>
                      {item.rentDate
                        ? new Date(item.rentDate).toLocaleDateString("en-GB")
                        : "N/A"}
                    </Box>
                  </Box>

                  <Box>
                    <Box variant="awsui-key-label">Return Date</Box>
                    <Box>
                      {item.returnDate
                        ? new Date(item.returnDate).toLocaleDateString("en-GB")
                        : "N/A"}
                    </Box>
                  </Box>
                </SpaceBetween>

                <Box textAlign="center">
                  {item.bookId?.image ? (
                    <img
                      src={item.bookId.image}
                      alt={item.bookId.title}
                      style={{
                        width: "120px",
                        height: "160px",
                        objectFit: "cover",
                        borderRadius: "6px",
                        border: "1px solid #e0e0e0",
                        maxWidth: "100%"
                      }}
                    />
                  ) : (
                    <Box>No Image</Box>
                  )}
                </Box>
              </Grid>

              <Button
                fullWidth
                variant="primary"
                onClick={() => handleReturn(item._id)}
              >
                Return Book
              </Button>
            </SpaceBetween>
          </Container>
        ))}
      </div>
    ) : (
      <Box textAlign="center" padding="l">
        <b>No rented books</b>
      </Box>
    )}
  </SpaceBetween>
</Container>
      </SpaceBetween>
          )}

          {/* Success Modal */}
          <Modal
            visible={successModal.visible}
            onDismiss={() => setSuccessModal({ ...successModal, visible: false })}
            header={
              <Box textAlign="center" fontSize="heading-xl">
                ✅
              </Box>
            }
            footer={
              <Box textAlign="center">
                <Button 
                  variant="primary" 
                  onClick={() => setSuccessModal({ ...successModal, visible: false })}
                >
                  Continue
                </Button>
              </Box>
            }
          >
            <SpaceBetween size="m" alignItems="center">
              <Box textAlign="center" fontSize="heading-l" fontWeight="bold">
                {successModal.title}
              </Box>
              <Box textAlign="center" color="text-body-secondary">
                {successModal.message}
              </Box>
            </SpaceBetween>
          </Modal>
        </ContentLayout>
      }
    />
  );
}