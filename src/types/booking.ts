export interface ReservationInquiry {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  villaId: string;
  message: string;
}

export type ReservationErrors = Partial<
  Record<"checkIn" | "checkOut" | "adults" | "children" | "villaId", string>
>;
