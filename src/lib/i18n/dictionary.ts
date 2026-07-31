export type Lang = 'en' | 'th';

export interface Dictionary {
    navbar: {
        searchPlaceholder: string;
        concerts: string;
        festivals: string;
        myPasses: string;
        adminBackstage: string;
        switchAccount: string;
    };
    home: {
        featured: string;
        bookTickets: string;
        allEvents: string;
        inQueueNow: string;
        startsFrom: string;
        getTickets: string;
        notifyMe: string;
        statusAvailable: string;
        statusHighTraffic: string;
        statusComingSoon: string;
        statusSoldOut: string;
        onSaleNow: string;
        onSaleNowDesc: string;
        comingSoon: string;
        comingSoonDesc: string;
        viewAll: string;
    };
    eventDetail: {
        ticketTiers: string;
        regulations: string;
        gateMap: string;
        joinQueue: string;
        zonePricingBreakdown: string;
        priceTiersLabel: string;
    };
    queue: {
        waitingRoomTitle: string;
        joiningAs: string;
        joinQueueLine: string;
        inLine: string;
        doNotRefresh: string;
        currentRank: string;
        yourTurn: string;
        rankOneHint: string;
        proceedToSeats: string;
        connectionError: string;
        tryAgain: string;
        switchAccountsHint: string;
    };
    seats: {
        stage: string;
        available: string;
        selected: string;
        held: string;
        selectedTickets: string;
        noneSelected: string;
        totalAmount: string;
        confirmSeats: string;
        backToQueue: string;
    };
    checkout: {
        expirationTimer: string;
        paymentTitle: string;
        paymentSubtitle: string;
        paymentAmount: string;
        orderReference: string;
        event: string;
        zoneSeats: string;
        confirmPayment: string;
        backToSeatMap: string;
        encryptedCheckout: string;
    };
    tickets: {
        officialEntryPass: string;
        verifiedPass: string;
        dateTime: string;
        zoneSeats: string;
        amountPaid: string;
        orderRef: string;
        refreshIn: string;
        antiScreenshot: string;
        saveToWallet: string;
        backToEvents: string;
        noActiveTicket: string;
    };
}

const en: Dictionary = {
    navbar: {
        searchPlaceholder: 'Search artists, venues, events',
        concerts: 'Concerts',
        festivals: 'Festivals',
        myPasses: 'My Passes',
        adminBackstage: 'Admin Backstage',
        switchAccount: 'Switch account (demo)',
    },
    home: {
        featured: 'Featured',
        bookTickets: 'Book Tickets Now',
        allEvents: 'All Events',
        inQueueNow: 'in the queue right now',
        startsFrom: 'Starts from',
        getTickets: 'Get tickets',
        notifyMe: 'Notify me',
        statusAvailable: 'Available',
        statusHighTraffic: 'High traffic queue',
        statusComingSoon: 'Coming soon',
        statusSoldOut: 'Sold out',
        onSaleNow: 'On sale now',
        onSaleNowDesc: "Grab tickets before they're gone — queueing is fair, first come first served.",
        comingSoon: 'Coming soon',
        comingSoonDesc: "Set a reminder and we'll notify you the moment tickets go live.",
        viewAll: 'View all',
    },
    eventDetail: {
        ticketTiers: 'Ticket Tiers & Pricing',
        regulations: 'Entry Regulations & Policy',
        gateMap: 'Venue Gate Map',
        joinQueue: 'Join Virtual Waiting Room Queue',
        zonePricingBreakdown: 'Zone Pricing Breakdown',
        priceTiersLabel: 'Price Tiers',
    },
    queue: {
        waitingRoomTitle: 'Virtual Waiting Room',
        joiningAs: 'Joining as',
        joinQueueLine: 'Join Virtual Queue Line',
        inLine: 'You are in Line!',
        doNotRefresh: 'Please do not refresh or close this browser tab.',
        currentRank: 'Your current rank',
        yourTurn: "It's Your Turn!",
        rankOneHint: 'You have reached Rank #1. Lock your seats now!',
        proceedToSeats: 'Proceed to Interactive Seat Map',
        connectionError: 'Connection Error',
        tryAgain: 'Try Again',
        switchAccountsHint: 'Switch accounts from the navbar to simulate multiple concurrent bookings.',
    },
    seats: {
        stage: '★ Stage / Main Perform Area ★',
        available: 'Available',
        selected: 'Selected',
        held: 'Held (Locked)',
        selectedTickets: 'Selected Tickets',
        noneSelected: 'None selected',
        totalAmount: 'Total Amount',
        confirmSeats: 'Confirm & Lock Seats Now',
        backToQueue: 'Back to Queue',
    },
    checkout: {
        expirationTimer: 'Seat Lock Expiration Timer',
        paymentTitle: 'PromptPay Dynamic QR Payment',
        paymentSubtitle: 'Scan QR Code using any Mobile Banking app in Thailand to complete order.',
        paymentAmount: 'Payment Amount',
        orderReference: 'Order Reference ID',
        event: 'Event',
        zoneSeats: 'Zone / Seats',
        confirmPayment: 'Simulate Successful Payment',
        backToSeatMap: 'Back to Seat Map',
        encryptedCheckout: '256-Bit Encrypted Checkout',
    },
    tickets: {
        officialEntryPass: 'Official Entry Pass',
        verifiedPass: 'Verified Pass',
        dateTime: 'Date & Time',
        zoneSeats: 'Zone / Seats',
        amountPaid: 'Amount Paid',
        orderRef: 'Order Ref',
        refreshIn: 'Dynamic HMAC QR refreshes in',
        antiScreenshot: 'Anti-screenshot security active. Present this live pass at the gate entrance.',
        saveToWallet: 'Save Pass to Apple / Google Wallet',
        backToEvents: 'Back to Events',
        noActiveTicket: 'No active ticket',
    },
};

const th: Dictionary = {
    navbar: {
        searchPlaceholder: 'ค้นหาศิลปิน, สถานที่, กิจกรรม',
        concerts: 'คอนเสิร์ต',
        festivals: 'เทศกาล',
        myPasses: 'บัตรของฉัน',
        adminBackstage: 'หลังบ้านผู้ดูแล',
        switchAccount: 'สลับบัญชี (เดโม)',
    },
    home: {
        featured: 'แนะนำ',
        bookTickets: 'จองบัตรเลย',
        allEvents: 'กิจกรรมทั้งหมด',
        inQueueNow: 'คนกำลังต่อคิวอยู่ตอนนี้',
        startsFrom: 'เริ่มต้นที่',
        getTickets: 'ซื้อบัตร',
        notifyMe: 'แจ้งเตือนฉัน',
        statusAvailable: 'พร้อมจำหน่าย',
        statusHighTraffic: 'คิวหนาแน่นสูง',
        statusComingSoon: 'เร็วๆ นี้',
        statusSoldOut: 'บัตรหมด',
        onSaleNow: 'เปิดจำหน่ายแล้ว',
        onSaleNowDesc: 'รีบซื้อบัตรก่อนหมด — ระบบคิวยุติธรรม เรียงตามลำดับก่อนหลัง',
        comingSoon: 'เร็วๆ นี้',
        comingSoonDesc: 'ตั้งเตือนไว้ แล้วเราจะแจ้งคุณทันทีที่บัตรเปิดขาย',
        viewAll: 'ดูทั้งหมด',
    },
    eventDetail: {
        ticketTiers: 'ระดับบัตรและราคา',
        regulations: 'กฎระเบียบการเข้างาน',
        gateMap: 'ผังประตูเข้างาน',
        joinQueue: 'เข้าร่วมห้องรอเสมือนจริง',
        zonePricingBreakdown: 'รายละเอียดราคาตามโซน',
        priceTiersLabel: 'ระดับราคา',
    },
    queue: {
        waitingRoomTitle: 'ห้องรอเสมือนจริง',
        joiningAs: 'เข้าร่วมในชื่อ',
        joinQueueLine: 'เข้าคิวเสมือนจริง',
        inLine: 'คุณอยู่ในคิวแล้ว!',
        doNotRefresh: 'กรุณาอย่ารีเฟรชหรือปิดแท็บนี้',
        currentRank: 'อันดับปัจจุบันของคุณ',
        yourTurn: 'ถึงคิวคุณแล้ว!',
        rankOneHint: 'คุณอยู่อันดับ #1 แล้ว รีบล็อกที่นั่งตอนนี้!',
        proceedToSeats: 'ไปเลือกที่นั่ง',
        connectionError: 'การเชื่อมต่อผิดพลาด',
        tryAgain: 'ลองอีกครั้ง',
        switchAccountsHint: 'สลับบัญชีจากแถบเมนูเพื่อจำลองการจองพร้อมกันหลายคน',
    },
    seats: {
        stage: '★ เวที / พื้นที่การแสดงหลัก ★',
        available: 'ว่าง',
        selected: 'เลือกแล้ว',
        held: 'ถูกจองชั่วคราว',
        selectedTickets: 'บัตรที่เลือก',
        noneSelected: 'ยังไม่ได้เลือก',
        totalAmount: 'ยอดรวม',
        confirmSeats: 'ยืนยันและล็อกที่นั่ง',
        backToQueue: 'กลับไปที่คิว',
    },
    checkout: {
        expirationTimer: 'เวลานับถอยหลังการล็อกที่นั่ง',
        paymentTitle: 'ชำระเงินผ่าน PromptPay QR',
        paymentSubtitle: 'สแกน QR โค้ดด้วยแอปธนาคารมือถือเพื่อชำระเงิน',
        paymentAmount: 'ยอดชำระเงิน',
        orderReference: 'หมายเลขคำสั่งซื้อ',
        event: 'กิจกรรม',
        zoneSeats: 'โซน / ที่นั่ง',
        confirmPayment: 'จำลองการชำระเงินสำเร็จ',
        backToSeatMap: 'กลับไปที่ผังที่นั่ง',
        encryptedCheckout: 'การชำระเงินเข้ารหัส 256 บิต',
    },
    tickets: {
        officialEntryPass: 'บัตรเข้างานอย่างเป็นทางการ',
        verifiedPass: 'บัตรที่ยืนยันแล้ว',
        dateTime: 'วันและเวลา',
        zoneSeats: 'โซน / ที่นั่ง',
        amountPaid: 'ยอดที่ชำระ',
        orderRef: 'หมายเลขคำสั่งซื้อ',
        refreshIn: 'QR รีเฟรชใน',
        antiScreenshot: 'ระบบป้องกันการแคปหน้าจอทำงานอยู่ นำบัตรนี้แสดงที่ประตูทางเข้า',
        saveToWallet: 'บันทึกบัตรลง Apple / Google Wallet',
        backToEvents: 'กลับไปที่กิจกรรม',
        noActiveTicket: 'ไม่มีบัตรที่ใช้งานอยู่',
    },
};

export const DICTIONARIES: Record<Lang, Dictionary> = { en, th };
