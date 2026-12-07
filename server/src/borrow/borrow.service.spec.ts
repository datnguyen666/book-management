import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { BorrowStatus, NotificationType } from '@prisma/client';
import { NotificationService } from '../notification/notification.service';
import { PrismaService } from '../prisma/prisma.service';
import { BorrowService } from './borrow.service';

describe('BorrowService', () => {
  let service: BorrowService;

  const mockTx = {
    book: {
      updateMany: jest.fn(),
      findUnique: jest.fn(),
    },
    borrowRecord: {
      update: jest.fn(),
    },
  };

  const mockPrismaService = {
    borrowRecord: {
      findUnique: jest.fn(),
    },
    $transaction: jest.fn((cb: (tx: typeof mockTx) => unknown) =>
      Promise.resolve(cb(mockTx)),
    ),
  };

  const mockNotificationService = {
    createNotification: jest.fn(),
    createForStaffAndAdmin: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BorrowService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: NotificationService,
          useValue: mockNotificationService,
        },
      ],
    }).compile();

    service = module.get<BorrowService>(BorrowService);
    jest.clearAllMocks();
  });

  describe('returnBook', () => {
    it('should update borrow record to RETURNED and notify both borrower and staff/admin', async () => {
      const returnedAt = new Date(2026, 11, 3, 15, 0, 0);
      mockPrismaService.borrowRecord.findUnique.mockResolvedValue({
        id: 10,
        memberId: 42,
        bookId: 7,
        status: BorrowStatus.BORROWING,
      });

      mockTx.book.updateMany.mockResolvedValue({ count: 1 });
      mockTx.borrowRecord.update.mockResolvedValue({
        id: 10,
        memberId: 42,
        bookId: 7,
        status: BorrowStatus.RETURNED,
        returnedAt,
        book: {
          id: 7,
          title: 'Clean Code',
          isbn: '9780132350884',
          quantity: 5,
          borrowedQuantity: 1,
        },
        processedBy: {
          id: 2,
          username: 'staff',
          fullName: 'Thủ thư A',
        },
        member: {
          id: 42,
          username: 'member01',
          fullName: 'Nguyễn Văn A',
          email: 'member01@book.local',
          memberCode: 'MEM-0001',
        },
      });
      mockTx.book.findUnique.mockResolvedValue({
        id: 7,
        title: 'Clean Code',
        quantity: 5,
        borrowedQuantity: 1,
      });

      const response = await service.returnBook(10, 2);

      expect(response.message).toBe('Book returned successfully');
      expect(mockTx.book.updateMany).toHaveBeenCalledWith({
        where: {
          id: 7,
          borrowedQuantity: { gt: 0 },
        },
        data: {
          borrowedQuantity: { decrement: 1 },
        },
      });
      expect(mockNotificationService.createNotification).toHaveBeenCalledTimes(
        1,
      );
      expect(mockNotificationService.createNotification).toHaveBeenCalledWith({
        userId: 42,
        title: 'Trả sách thành công',
        type: NotificationType.BORROW_RETURNED,
        link: '/my-borrows',
        borrowRecordId: 10,
        content:
          'Bạn đã hoàn trả cuốn sách "Clean Code" thành công vào ngày 03/12/2026. Cảm ơn bạn đã sử dụng dịch vụ thư viện.',
      });
      expect(
        mockNotificationService.createForStaffAndAdmin,
      ).toHaveBeenCalledTimes(1);
      expect(
        mockNotificationService.createForStaffAndAdmin,
      ).toHaveBeenCalledWith({
        title: 'Trả sách thành công',
        type: NotificationType.BORROW_RETURNED,
        link: '/borrows',
        borrowRecordId: 10,
        content:
          'Bạn đọc Nguyễn Văn A (MEM-0001) đã hoàn trả cuốn sách "Clean Code" vào ngày 03/12/2026 (xử lý bởi Thủ thư A).',
      });
    });

    it('should fallback to username and omit optional suffixes when memberCode or processedBy is absent', async () => {
      const returnedAt = new Date(2026, 11, 3, 15, 0, 0);
      mockPrismaService.borrowRecord.findUnique.mockResolvedValue({
        id: 11,
        memberId: 43,
        bookId: 8,
        status: BorrowStatus.BORROWING,
      });

      mockTx.book.updateMany.mockResolvedValue({ count: 1 });
      mockTx.borrowRecord.update.mockResolvedValue({
        id: 11,
        memberId: 43,
        bookId: 8,
        status: BorrowStatus.RETURNED,
        returnedAt,
        book: {
          id: 8,
          title: 'Refactoring',
          isbn: '9780134757599',
          quantity: 3,
          borrowedQuantity: 1,
        },
        processedBy: null,
        member: {
          id: 43,
          username: 'reader43',
          fullName: '',
          email: 'reader43@book.local',
          memberCode: null,
        },
      });
      mockTx.book.findUnique.mockResolvedValue({
        id: 8,
        title: 'Refactoring',
        quantity: 3,
        borrowedQuantity: 1,
      });

      await service.returnBook(11);

      expect(
        mockNotificationService.createForStaffAndAdmin,
      ).toHaveBeenCalledWith({
        title: 'Trả sách thành công',
        type: NotificationType.BORROW_RETURNED,
        link: '/borrows',
        borrowRecordId: 11,
        content:
          'Bạn đọc reader43 đã hoàn trả cuốn sách "Refactoring" vào ngày 03/12/2026.',
      });
    });

    it('should throw NotFoundException and not notify when borrow record does not exist', async () => {
      mockPrismaService.borrowRecord.findUnique.mockResolvedValue(null);

      await expect(service.returnBook(999, 2)).rejects.toThrow(
        NotFoundException,
      );
      expect(mockNotificationService.createNotification).not.toHaveBeenCalled();
      expect(
        mockNotificationService.createForStaffAndAdmin,
      ).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException and not notify when record is already returned', async () => {
      mockPrismaService.borrowRecord.findUnique.mockResolvedValue({
        id: 10,
        memberId: 42,
        bookId: 7,
        status: BorrowStatus.RETURNED,
      });

      await expect(service.returnBook(10, 2)).rejects.toThrow(
        BadRequestException,
      );
      expect(mockNotificationService.createNotification).not.toHaveBeenCalled();
      expect(
        mockNotificationService.createForStaffAndAdmin,
      ).not.toHaveBeenCalled();
    });
  });
});
