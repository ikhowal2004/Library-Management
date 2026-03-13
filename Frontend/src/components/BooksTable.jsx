import { useState } from "react";
import {
  Cards,
  Box,
  SpaceBetween,
  Button,
  Input,
  FormField,
  Select,
  Container,
  Header,
  Grid
} from "@cloudscape-design/components";

export default function BooksTable({ books, onDelete, onEdit, onAddNew }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [genreFilter, setGenreFilter] = useState({ label: "All Genres", value: "" });
  const [authorFilter, setAuthorFilter] = useState({ label: "All Authors", value: "" });

  const getGenreOptions = () => {
    const genres = [...new Set(books.map(b => b.genre))].sort();
    return [
      { label: "All Genres", value: "" },
      ...genres.map(g => ({ label: g, value: g }))
    ];
  };

  const getAuthorOptions = () => {
    const authors = [...new Set(books.map(b => b.author))].sort();
    return [
      { label: "All Authors", value: "" },
      ...authors.map(a => ({ label: a, value: a }))
    ];
  };

  const filteredBooks = books.filter(book => {
    const matchesSearch = 
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.genre.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre = !genreFilter.value || book.genre === genreFilter.value;
    const matchesAuthor = !authorFilter.value || book.author === authorFilter.value;
    return matchesSearch && matchesGenre && matchesAuthor;
  });

  const clearFilters = () => {
    setSearchQuery("");
    setGenreFilter({ label: "All Genres", value: "" });
    setAuthorFilter({ label: "All Authors", value: "" });
  };

  return (
    <SpaceBetween size="l">
      <Container header={<Header variant="h2">🔍 Search Books</Header>}>
        <SpaceBetween size="m">
          <FormField label="Search">
            <Input
              value={searchQuery}
              onChange={({ detail }) => setSearchQuery(detail.value)}
              placeholder="Search by title, author, or genre..."
              type="search"
            />
          </FormField>
          <Grid gridDefinition={[{ colspan: 4 }, { colspan: 4 }, { colspan: 4 }]}>
            <FormField label="Genre">
              <Select
                selectedOption={genreFilter}
                onChange={({ detail }) => setGenreFilter(detail.selectedOption)}
                options={getGenreOptions()}
              />
            </FormField>
            <FormField label="Author">
              <Select
                selectedOption={authorFilter}
                onChange={({ detail }) => setAuthorFilter(detail.selectedOption)}
                options={getAuthorOptions()}
              />
            </FormField>
            <FormField label=" ">
              <Button onClick={clearFilters} fullWidth>Clear Filters</Button>
            </FormField>
          </Grid>
        </SpaceBetween>
      </Container>

      {/* Books Cards */}
      <Container header={
        <Header 
          variant="h2"
          actions={
            <Button variant="primary" iconName="add-plus" onClick={onAddNew}>
              Add New Book
            </Button>
          }
        >
          📚 All Books ({filteredBooks.length})
        </Header>
      }>
        <Cards
          cardDefinition={{
            header: item => (
              <Box fontSize="heading-m" fontWeight="bold" color="text-label">
                {item.title}
              </Box>
            ),
            sections: [
              {
                id: "content",
                content: item => (
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                    {/* Left side - Details */}
                    <div style={{ flex: 1 }}>
                      <SpaceBetween size="s">
                        <Box>
                          <Box variant="awsui-key-label">Author</Box>
                          <Box>{item.author}</Box>
                        </Box>
                        <Box>
                          <Box variant="awsui-key-label">Genre</Box>
                          <Box>{item.genre}</Box>
                        </Box>
                        <Box>
                          <Box variant="awsui-key-label">Published</Box>
                          <Box>
                            {new Date(item.publishedDate).toLocaleDateString('en-US', { 
                              day: '2-digit', 
                              month: 'short', 
                              year: 'numeric' 
                            })}
                          </Box>
                        </Box>
                        <Box>
                          <Box variant="awsui-key-label">Available Copies</Box>
                          <Box fontWeight="bold" color={item.availableCopies > 0 ? "text-status-success" : "text-status-error"}>
                            {item.availableCopies} / {item.totalCopies}
                          </Box>
                        </Box>
                        <SpaceBetween direction="horizontal" size="xs">
                          <Button 
                            onClick={() => onEdit(item)}
                            iconName="edit"
                          >
                            Edit
                          </Button>
                          <Button 
                            onClick={() => onDelete(item._id)}
                            iconName="remove"
                            variant="primary"
                          >
                            Delete
                          </Button>
                        </SpaceBetween>
                      </SpaceBetween>
                    </div>
                    
                    {/* Right side - Image */}
                    <div style={{ flexShrink: 0 }}>
                      <img 
                        src={item.image || 'https://via.placeholder.com/120x160?text=No+Image'} 
                        alt={item.title}
                        style={{ 
                          width: '120px',
                          height: '160px',
                          borderRadius: '8px',
                          objectFit: 'cover',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                        }}
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/120x160?text=No+Image';
                        }}
                      />
                    </div>
                  </div>
                )
              }
            ]
          }}
          cardsPerRow={[
            { cards: 1 },
            { minWidth: 500, cards: 2 },
            { minWidth: 900, cards: 3 }
          ]}
          items={filteredBooks}
          empty={
            <Box textAlign="center" color="inherit" padding="xxl">
              <Box variant="strong" fontSize="heading-m">
                📚 No books found
              </Box>
              <Box variant="p" color="text-body-secondary">
                Try adjusting your search or filters
              </Box>
            </Box>
          }
        />
      </Container>
    </SpaceBetween>
  );
}