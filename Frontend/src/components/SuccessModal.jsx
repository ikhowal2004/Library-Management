import {
  Modal,
  Box,
  Button,
  SpaceBetween
} from "@cloudscape-design/components";

export default function SuccessModal({ visible, onClose, title, message }) {
  return (
    <Modal
      visible={visible}
      onDismiss={onClose}
      header={
        <Box textAlign="center" fontSize="heading-xl">
          ✅
        </Box>
      }
      footer={
        <Box textAlign="center">
          <Button variant="primary" onClick={onClose}>
            Continue
          </Button>
        </Box>
      }
    >
      <SpaceBetween size="m" alignItems="center">
        <Box textAlign="center" fontSize="heading-l" fontWeight="bold">
          {title}
        </Box>
        <Box textAlign="center" color="text-body-secondary">
          {message}
        </Box>
      </SpaceBetween>
    </Modal>
  );
}