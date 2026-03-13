import {
  Modal,
  Form,
  FormField,
  Input,
  Button,
  SpaceBetween
} from "@cloudscape-design/components";
import { useState } from "react";

export default function AddBookModal({ visible, onClose, onSubmit }) {
  const [form, setForm] = useState({
    title: "",
    author: "",
    genre: "",
    publishedDate: "",
    totalCopies: "",
    image: ""
  });

  const handleChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = () => {
    onSubmit({
      ...form,
      totalCopies: Number(form.totalCopies),
      availableCopies: Number(form.totalCopies),
      image: form.image || "https://placehold.co/120x160"
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      onDismiss={onClose}
      header="➕ Add New Book"
      footer={
        <SpaceBetween direction="horizontal" size="s">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit}>
            Add Book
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
