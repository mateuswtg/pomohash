import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface ModernModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}

const ModernModal = ({ isOpen, onClose, children, className }: ModernModalProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent 
        className={cn(
          "max-w-md sm:my-0", // Remove default vertical margin to prevent conflicts
          // We override the default vertical centering to align with the main content,
          // but we must also re-state the horizontal centering and animations to ensure
          // they are correctly applied, especially in production builds.
          "top-[20vh] left-1/2 -translate-x-1/2 translate-y-0",
          "data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[20vh]",
          "data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[18vh]",
          className
        )}
      >
        {children}
      </DialogContent>
    </Dialog>
  );
};

const ModalHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <DialogHeader className={cn("text-left space-y-2", className)} {...props} />
);

const ModalTitle = ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <DialogTitle className={cn("text-xl font-bold", className)} {...props} />
);

const ModalDescription = ({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <DialogDescription className={cn("text-sm text-muted-foreground", className)} {...props} />
);

const ModalBody = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("py-4", className)} {...props} />
);

const ModalFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <DialogFooter className={cn("sm:justify-end gap-2 pt-2", className)} {...props} />
);

export { ModernModal, ModalHeader, ModalTitle, ModalDescription, ModalBody, ModalFooter };