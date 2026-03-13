import { useEffect, useState, useMemo } from 'react';
import {
  getBooks,
  deleteBook,
  addBook,
  updateBook,
  getRentRecords,
  getMembers,
} from '../services/api';
import BooksTable from './BooksTable';
import {
  Button,
  Table,
  Spinner,
  Badge,
  Modal,
  Cards,
  Box,
  SpaceBetween,
  PropertyFilter,
  Pagination,
  CollectionPreferences,
} from '@cloudscape-design/components';
import AddBookModal from './AddBookModal';
import EditBookModal from './EditBookModal';
import SuccessModal from './SuccessModal';

export function BooksSection() {
  const [books, setBooks] = useState([]);
  const [editingBook, setEditingBook] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteBookId, setDeleteBookId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [searchText, setSearchText] = useState('');
  const [selectedAuthor, setSelectedAuthor] = useState('all');
  const [selectedGenre, setSelectedGenre] = useState('all');

  const loadBooks = async () => {
    setLoading(true);
    const data = await getBooks();
    setBooks(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const authors = [...new Set(books.map((b) => b.author).filter(Boolean))];
  const genres = [...new Set(books.map((b) => b.genre).filter(Boolean))];

  const filteredBooks = books.filter((b) => {
    const q = searchText.toLowerCase();
    const matchesSearch =
      b.title?.toLowerCase().includes(q) || b.author?.toLowerCase().includes(q);
    const matchesAuthor =
      selectedAuthor === 'all' ? true : b.author === selectedAuthor;
    const matchesGenre =
      selectedGenre === 'all' ? true : b.genre === selectedGenre;
    return matchesSearch && matchesAuthor && matchesGenre;
  });

  if (loading) return <Spinner />;

  return (
    <>
      <BooksTable
        books={filteredBooks}
        onDelete={(id) => {
          setDeleteBookId(id);
          setDeleteOpen(true);
        }}
        onEdit={(book) => {
          setEditingBook(book);
          setEditOpen(true);
        }}
        onAddNew={() => setAddOpen(true)}
      />

      <AddBookModal
        visible={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={async (book) => {
          await addBook(book);
          setAddOpen(false);
          loadBooks();
        }}
      />

      <EditBookModal
        visible={editOpen}
        onClose={() => setEditOpen(false)}
        book={editingBook}
        onSubmit={async (updatedBook) => {
          await updateBook(editingBook._id, updatedBook);
          setEditOpen(false);
          loadBooks();
        }}
      />

      <Modal
        visible={deleteOpen}
        onDismiss={() => setDeleteOpen(false)}
        header="Confirm Delete"
        footer={
          <Box float="right">
            <SpaceBetween direction="horizontal" size="xs">
              <Button onClick={() => setDeleteOpen(false)}>Cancel</Button>
              <Button
                variant="primary"
                onClick={async () => {
                  await deleteBook(deleteBookId);
                  setDeleteOpen(false);
                  loadBooks();
                }}
              >
                Delete Book
              </Button>
            </SpaceBetween>
          </Box>
        }
      >
        Are you sure you want to delete this book?
      </Modal>

      <SuccessModal visible={false} onClose={() => {}} />
    </>
  );
}

  //  RENT RECORDS SECTION 

export function RentRecordsSection() {
  const [allRecords, setAllRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState({
    tokens: [],
    operation: 'and',
  });

  const [currentPageIndex, setCurrentPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [visibleColumns, setVisibleColumns] = useState([
    'user',
    'book',
    'rentDate',
    'returnDate',
    'status',
  ]);

  // 🔥 ALL PREFERENCE STATES
  const [contentDensity, setContentDensity] = useState('comfortable');
  const [wrapLines, setWrapLines] = useState(false);
  const [stripedRows, setStripedRows] = useState(false);
  const [stickyColumns, setStickyColumns] = useState({ first: 0, last: 0 });

  const loadRecords = async () => {
    setLoading(true);
    const data = await getRentRecords();
    const formattedData = Array.isArray(data) ? data : [];
    setAllRecords(formattedData);
    setFilteredRecords(formattedData);
    setLoading(false);
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const uniqueUserNames = useMemo(() => {
    return [...new Set(allRecords.map((r) => r.userName).filter(Boolean))];
  }, [allRecords]);

  const uniqueBookTitles = useMemo(() => {
    return [...new Set(allRecords.map((r) => r.bookTitle).filter(Boolean))];
  }, [allRecords]);

  const filteringProperties = useMemo(
    () => [
      {
        key: 'userName',
        propertyLabel: 'User',
        operators: ['=', '!=', ':', '!:'],
      },
      {
        key: 'bookTitle',
        propertyLabel: 'Book',
        operators: ['=', '!=', ':', '!:'],
      },
      {
        key: 'status',
        propertyLabel: 'Status',
        operators: ['=', '!='],
      },
    ],
    []
  );

  const filteringOptions = useMemo(() => {
    const options = [];
    uniqueUserNames.forEach((name) => {
      options.push({ propertyKey: 'userName', value: name });
    });
    uniqueBookTitles.forEach((title) => {
      options.push({ propertyKey: 'bookTitle', value: title });
    });
    options.push({ propertyKey: 'status', value: 'rented' });
    options.push({ propertyKey: 'status', value: 'returned' });
    return options;
  }, [uniqueUserNames, uniqueBookTitles]);

  const handlePropertyFilterChange = (event) => {
    const searchVal = event.detail;
    setQuery(searchVal);
    setCurrentPageIndex(1);

    let filtered = allRecords;
    if (!searchVal.tokens || searchVal.tokens.length === 0) {
      setFilteredRecords(allRecords);
      return;
    }

    searchVal.tokens.forEach((token) => {
      const { propertyKey, operator, value } = token;

      if (!propertyKey && value) {
        filtered = filtered.filter((record) =>
          Object.values(record).some((fieldValue) => {
            if (typeof fieldValue === 'string') {
              return fieldValue.toLowerCase().includes(value.toLowerCase());
            }
            return false;
          })
        );
        return;
      }

      if (propertyKey === 'userName') {
        const searchValue = (value || '').toLowerCase();
        filtered = filtered.filter((record) => {
          const userName = (record.userName || '').toLowerCase();
          if (operator === '=') return userName === searchValue;
          if (operator === '!=') return userName !== searchValue;
          if (operator === ':') return userName.includes(searchValue);
          if (operator === '!:') return !userName.includes(searchValue);
          return true;
        });
      }

      if (propertyKey === 'bookTitle') {
        const searchValue = (value || '').toLowerCase();
        filtered = filtered.filter((record) => {
          const bookTitle = (record.bookTitle || '').toLowerCase();
          if (operator === '=') return bookTitle === searchValue;
          if (operator === '!=') return bookTitle !== searchValue;
          if (operator === ':') return bookTitle.includes(searchValue);
          if (operator === '!:') return !bookTitle.includes(searchValue);
          return true;
        });
      }

      if (propertyKey === 'status') {
        filtered = filtered.filter((record) => {
          const status = record.returned ? 'returned' : 'rented';
          if (operator === '=') return status === value;
          if (operator === '!=') return status !== value;
          return true;
        });
      }
    });

    setFilteredRecords(filtered);
  };

  const paginatedRecords = useMemo(() => {
    const startIndex = (currentPageIndex - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredRecords.slice(startIndex, endIndex);
  }, [filteredRecords, currentPageIndex, pageSize]);

  const allColumnDefinitions = [
    { id: 'user', header: 'User', cell: (r) => r.userName || '—' },
    { id: 'book', header: 'Book', cell: (r) => r.bookTitle || '—' },
    {
      id: 'rentDate',
      header: 'Rented On',
      cell: (r) =>
        r.rentDate ? new Date(r.rentDate).toLocaleDateString('en-GB') : '—',
    },
    {
      id: 'returnDate',
      header: 'Return Date',
      cell: (r) =>
        r.returnDate
          ? new Date(r.returnDate).toLocaleDateString('en-GB')
          : '—',
    },
    {
      id: 'status',
      header: 'Status',
      cell: (r) => (
        <Badge color={r.returned ? 'green' : 'blue'}>
          {r.returned ? 'Returned' : 'Rented'}
        </Badge>
      ),
    },
  ];

  const visibleColumnDefinitions = allColumnDefinitions.filter((col) =>
    visibleColumns.includes(col.id)
  );

  if (loading) return <Spinner />;

  return (
    <>
      {/* 🔥 DYNAMIC CSS BASED ON PREFERENCES */}
      <style>{`
        /* Comfortable mode */
        ${
          contentDensity === 'comfortable'
            ? `
          .awsui-table tbody tr td {
            padding: 12px 16px !important;
            font-size: 14px !important;
            line-height: 1.6 !important;
          }
          .awsui-table thead th {
            padding: 12px 16px !important;
            font-size: 14px !important;
          }
        `
            : ''
        }

        /* Compact mode */
        ${
          contentDensity === 'compact'
            ? `
          .awsui-table tbody tr td {
            padding: 6px 12px !important;
            font-size: 13px !important;
            line-height: 1.4 !important;
          }
          .awsui-table thead th {
            padding: 8px 12px !important;
            font-size: 13px !important;
          }
        `
            : ''
        }

        /* Wrap lines */
        ${
          wrapLines
            ? `
          .awsui-table tbody tr td {
            white-space: normal !important;
            word-wrap: break-word !important;
          }
        `
            : `
          .awsui-table tbody tr td {
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
          }
        `
        }

        /* Striped rows */
        ${
          stripedRows
            ? `
          .awsui-table tbody tr:nth-child(even) {
            background-color: #f9f9f9 !important;
          }
          .awsui-table tbody tr:nth-child(odd) {
            background-color: #ffffff !important;
          }
        `
            : ''
        }
      `}</style>

      <Table
        header="📋 Rent Records"
        items={paginatedRecords}
        columnDefinitions={visibleColumnDefinitions}
        stickyHeader
        stickyColumns={stickyColumns}
        stripedRows={stripedRows}
        wrapLines={wrapLines}
        filter={
          <Box margin={{ bottom: 'm' }}>
            {uniqueUserNames.length > 0 ? (
              <PropertyFilter
                key={`filter-${uniqueUserNames.length}-${uniqueBookTitles.length}`}
                query={query}
                onChange={handlePropertyFilterChange}
                filteringProperties={filteringProperties}
                filteringOptions={filteringOptions}
                filteringPlaceholder="Search rent records"
                filteringAriaLabel="Filter rent records"
                countText={`${filteredRecords.length} of ${allRecords.length} records`}
                expandToViewport
                freeTextFiltering={{ disabled: true }}
                i18nStrings={{
                  dismissAriaLabel: 'Dismiss',
                  groupValuesText: 'Values',
                  groupPropertiesText: 'Filters',
                  operatorsText: 'Operators',
                  operationAndText: 'and',
                  operationOrText: 'or',
                  operatorEqualsText: 'Equals',
                  operatorDoesNotEqualText: 'Does not equal',
                  operatorContainsText: 'Contains',
                  operatorDoesNotContainText: 'Does not contain',
                  editTokenHeader: 'Edit filter',
                  propertyText: 'Property',
                  operatorText: 'Operator',
                  valueText: 'Value',
                  cancelActionText: 'Cancel',
                  applyActionText: 'Apply',
                  clearFiltersText: 'Clear filters',
                  removeTokenButtonAriaLabel: () => 'Remove token',
                }}
              />
            ) : (
              <Box textAlign="center" color="text-status-inactive">
                Loading filters...
              </Box>
            )}
          </Box>
        }
        pagination={
          <Pagination
            currentPageIndex={currentPageIndex}
            pagesCount={Math.ceil(filteredRecords.length / pageSize)}
            onChange={({ detail }) =>
              setCurrentPageIndex(detail.currentPageIndex)
            }
          />
        }
        preferences={
          <CollectionPreferences
            title="Preferences"
            confirmLabel="Confirm"
            cancelLabel="Cancel"
            preferences={{
              pageSize: pageSize,
              visibleContent: visibleColumns,
              contentDensity: contentDensity,
              wrapLines: wrapLines,
              stripedRows: stripedRows,
              stickyColumns: stickyColumns,
            }}
            onConfirm={({ detail }) => {
              setPageSize(detail.pageSize);
              setVisibleColumns(detail.visibleContent);
              setContentDensity(detail.contentDensity);
              setWrapLines(detail.wrapLines);
              setStripedRows(detail.stripedRows);
              setStickyColumns(detail.stickyColumns);
              setCurrentPageIndex(1);
            }}
            pageSizePreference={{
              title: 'Page size',
              options: [
                { value: 10, label: '10 Records' },
                { value: 20, label: '20 Records' },
                { value: 30, label: '30 Records' },
                { value: 100, label: '100 Records' },
              ],
            }}
            wrapLinesPreference={{
              label: 'Wrap lines',
            }}
            stripedRowsPreference={{
              label: 'Striped rows',
            }}
            comfortableModePreference={{
              label: 'Comfortable mode',
            }}
            contentDensityPreference={{
              label: 'Comfortable mode',
              options: [
                {
                  id: 'comfortable',
                  label: 'Comfortable',
                  description: 'Default spacing with more breathing room',
                },
               
              ],
            }}
            
            visibleContentPreference={{
              title: 'Select columns to view',
              options: [
                {
                  label: 'Main properties',
                  options: [
                    { id: 'user', label: 'User' },
                    { id: 'book', label: 'Book' },
                    { id: 'rentDate', label: 'Rented On' },
                    { id: 'returnDate', label: 'Return Date' },
                    { id: 'status', label: 'Status' },
                  ],
                },
              ],
            }}
          />
        }
        empty="No rent records found"
      />
    </>
  );
}
export function MembersSection() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadMembers = async () => {
    setLoading(true);
    const data = await getMembers();
    setMembers(data);
    setLoading(false);
  };

  useEffect(() => {
    loadMembers();
  }, []);

  return loading ? (
    <Spinner />
  ) : (
    <Table
      header="👥 Members"
      items={members}
      columnDefinitions={[
        { id: 'name', header: 'Name', cell: (m) => m.Name },
        { id: 'email', header: 'Email', cell: (m) => m.Email },
        {
          id: 'role',
          header: 'Role',
          cell: (m) => (
            <Badge color={m.role === 'admin' ? 'red' : 'blue'}>{m.role}</Badge>
          ),
        },
        {
          id: 'joined',
          header: 'Joined On',
          cell: (m) =>
            m.createdAt
              ? new Date(m.createdAt).toLocaleDateString('en-GB')
              : '—',
        },
      ]}
      empty="No members found"
    />
  );
}