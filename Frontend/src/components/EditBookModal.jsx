import {
  Modal,
  Form,
  FormField,
  Input,
  Button,
  SpaceBetween
} from "@cloudscape-design/components";
import { useEffect, useState } from "react";

export default function EditBookModal({ visible, onClose, book, onSubmit }) {
  const [form, setForm] = useState(null);

  useEffect(() => {
    if (book) {
      setForm({
        title: book.title || "",
        author: book.author || "",
        genre: book.genre || "",
        publishedDate: book.publishedDate
          ? book.publishedDate.split("T")[0]
          : "",
        totalCopies: book.totalCopies || 0,
        availableCopies: book.availableCopies || 0,
        image: book.image || ""
      });
    }
  }, [book]);

  if (!form) return null;

  const handleChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    onSubmit(form);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      onDismiss={onClose}
      header="✏️ Edit Book"
      footer={
        <SpaceBetween direction="horizontal" size="s">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={handleSave}>
            Save Changes
          </Button>
        </SpaceBetween>
      }
    >
      <Form>
        <SpaceBetween size="m">
          <FormField label="Title">
            <Input
              value={form.title}
              onChange={e => handleChange("title", e.detail.value)}
            />
          </FormField>

          <FormField label="Author">
            <Input
              value={form.author}
              onChange={e => handleChange("author", e.detail.value)}
            />
          </FormField>

          <FormField label="Genre">
            <Input
              value={form.genre}
              onChange={e => handleChange("genre", e.detail.value)}
            />
          </FormField>

          <FormField label="Published Date">
            <Input
              type="date"
              value={form.publishedDate}
              onChange={e => handleChange("publishedDate", e.detail.value)}
            />
          </FormField>

          <FormField label="Total Copies">
            <Input
              type="number"
              value={form.totalCopies}
              onChange={e => handleChange("totalCopies", e.detail.value)}
            />
          </FormField>

          <FormField label="Available Copies">
            <Input
              type="number"
              value={form.availableCopies}
              onChange={e => handleChange("availableCopies", e.detail.value)}
            />
          </FormField>

          <FormField label="Image URL">
            <Input
              value={form.image}
              onChange={e => handleChange("image", e.detail.value)}
            />
          </FormField>
        </SpaceBetween>
      </Form>
    </Modal>
  );
}
