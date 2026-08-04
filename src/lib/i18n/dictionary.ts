export type Lang = 'en' | 'th';

export interface Dictionary {
    navbar: {
        searchPlaceholder: string;
        concerts: string;
        festivals: string;
        myPasses: string;
        adminBackstage: string;
        switchAccount: string;
        theme: string;
        language: string;
    };
    auth: {
        login: string;
        register: string;
        logout: string;
        email: string;
        password: string;
        confirmPassword: string;
        showPassword: string;
        hidePassword: string;
        loginTitle: string;
        loginSubtitle: string;
        loginError: string;
        demoHint: string;
        noAccount: string;
        registerTitle: string;
        registerSubtitle: string;
        registerError: string;
        fullName: string;
        phone: string;
        nationalId: string;
        nationalIdHint: string;
        nationalIdOptionalHint: string;
        nationalIdInvalid: string;
        optional: string;
        termsAgreement: string;
        mustAgreeToTerms: string;
        passwordMismatch: string;
        passwordTooShort: string;
        alreadyHaveAccount: string;
        mustLoginToJoinQueue: string;
        adminOnlyPortal: string;
        adminLoginTitle: string;
        adminLoginSubtitle: string;
        adminLoginCta: string;
        adminDemoHint: string;
        enterVerificationCode: string;
        otpSentTo: string;
        invalidOtp: string;
        verifying: string;
        resendCode: string;
        resendCodeIn: string;
        resendFailed: string;
        resendCooldownError: string;
    };
    profile: {
        title: string;
        editSettings: string;
        member: string;
        nationalId: string;
        nationalIdNote: string;
        paymentMethods: string;
        paymentMethodsNote: string;
        myTicketsQuickLink: string;
    };
    settings: {
        title: string;
        accountDetails: string;
        savedMessage: string;
        emailLocked: string;
        emailPreferences: string;
        marketingEmails: string;
        smsAlerts: string;
        saveChanges: string;
        security: string;
        currentPassword: string;
        newPassword: string;
        passwordChanged: string;
        passwordChangeError: string;
        changePassword: string;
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
        overviewTab: string;
        lineupTab: string;
        faqTab: string;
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
        standing: string;
        seated: string;
        standingHint: string;
        maxTickets: string;
        selectAtLeastOne: string;
        soldOutError: string;
        reservationFailed: string;
        connectionFailed: string;
        totalLockReservation: string;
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
        eTicketSent: string;
        resendEmail: string;
        resendCooldown: string;
        resendSuccess: string;
    };
    admin: {
        sidebar: {
            controlModules: string;
            dashboard: string;
            events: string;
            orders: string;
            queue: string;
            users: string;
            news: string;
            scanner: string;
            payments: string;
            collapse: string;
            expand: string;
            categories: string;
            venues: string;
            groupOverview: string;
            groupCatalog: string;
            groupOrdersGate: string;
            groupUsers: string;
            groupContent: string;
            groupDanger: string;
        };
        dangerZone: {
            flushCacheLabel: string;
            flushCacheDesc: string;
            modalFlushTitle: string;
            modalFlushImpact: string;
            typeToConfirm: string;
            confirmPlaceholder: string;
            confirmAction: string;
            cancel: string;
            flushSuccess: string;
            flushError: string;
        };
        header: {
            exitBackstage: string;
            viewPublicSite: string;
            systemSettings: string;
            online: string;
        };
        common: {
            search: string;
            actions: string;
            viewDetails: string;
            configureSeats: string;
            prewarmStock: string;
            createEvent: string;
            allStatuses: string;
            noResults: string;
            saveChanges: string;
            saved: string;
        };
        events: {
            title: string;
            subtitle: string;
            columnEvent: string;
            columnVenue: string;
            columnDate: string;
            columnStatus: string;
            columnSales: string;
            columnRevenue: string;
            statusUpcoming: string;
            statusPreWaiting: string;
            statusLive: string;
            statusEnded: string;
        };
        categories: {
            title: string;
            subtitle: string;
        };
        venues: {
            title: string;
            subtitle: string;
        };
        users: {
            title: string;
            subtitle: string;
            columnUser: string;
            columnTier: string;
            columnRole: string;
            columnStatus: string;
            columnLastLogin: string;
            roleUser: string;
            roleStaffScanner: string;
            roleAdmin: string;
            statusActive: string;
            statusSuspended: string;
            auditLog: string;
        };
        kpi: {
            grossRevenue: string;
            ticketsIssued: string;
            activeHolds: string;
            scanVelocity: string;
        };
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
        theme: 'Theme',
        language: 'Language',
    },
    auth: {
        login: 'Log in',
        register: 'Register',
        logout: 'Log out',
        email: 'Email',
        password: 'Password',
        confirmPassword: 'Confirm password',
        showPassword: 'Show password',
        hidePassword: 'Hide password',
        loginTitle: 'Welcome back',
        loginSubtitle: 'Log in to continue booking.',
        loginError: 'Something went wrong. Please try again.',
        demoHint: 'Demo account: user@ticketpulse.com, password user123456.',
        noAccount: "Don't have an account?",
        registerTitle: 'Create your account',
        registerSubtitle: 'Sign up to join the queue and book tickets.',
        registerError: 'Something went wrong. Please try again.',
        fullName: 'Full name',
        phone: 'Phone number',
        nationalId: 'Thai National ID / Passport No.',
        nationalIdHint: 'Required for gate check-in — must match the ID presented at entry.',
        nationalIdOptionalHint: 'Optional for now — you can add it anytime in Settings. Some high-demand events require it before booking.',
        nationalIdInvalid: 'National ID must be exactly 13 numeric digits.',
        optional: 'Optional',
        termsAgreement: 'I agree to the Terms of Service and Privacy Policy.',
        mustAgreeToTerms: 'Please agree to the Terms of Service to continue.',
        passwordMismatch: 'Passwords do not match.',
        passwordTooShort: 'Password must be at least 6 characters.',
        alreadyHaveAccount: 'Already have an account?',
        mustLoginToJoinQueue: 'Log in to join the virtual queue.',
        adminOnlyPortal: 'This portal is for TicketPulse staff only.',
        adminLoginTitle: 'Backstage Staff Login',
        adminLoginSubtitle: 'Restricted access — TicketPulse admin staff only.',
        adminLoginCta: 'Enter Backstage',
        adminDemoHint: 'See dev credentials panel below.',
        enterVerificationCode: 'Enter Verification Code',
        otpSentTo: 'We sent a 6-digit code to',
        invalidOtp: 'Invalid or expired code. Please try again.',
        verifying: 'Verifying...',
        resendCode: 'Resend code',
        resendCodeIn: 'Resend code in {n}s',
        resendFailed: 'Failed to resend code. Please try again.',
        resendCooldownError: 'Please wait before requesting another code.',
    },
    profile: {
        title: 'My Profile',
        editSettings: 'Edit settings',
        member: 'Member',
        nationalId: 'National ID',
        nationalIdNote: 'Masked for security — shown in full only at the gate.',
        paymentMethods: 'Payment methods',
        paymentMethodsNote: 'Linked for fast PromptPay checkout.',
        myTicketsQuickLink: 'View my tickets',
    },
    settings: {
        title: 'Account Settings',
        accountDetails: 'Account details',
        savedMessage: 'Your changes have been saved.',
        emailLocked: 'Email is used to sign in and cannot be changed here.',
        emailPreferences: 'Email preferences',
        marketingEmails: 'Marketing emails',
        smsAlerts: 'SMS on-sale alerts',
        saveChanges: 'Save changes',
        security: 'Security',
        currentPassword: 'Current password',
        newPassword: 'New password',
        passwordChanged: 'Password updated successfully.',
        passwordChangeError: 'Unable to update password.',
        changePassword: 'Change password',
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
        regulations: 'Terms & Rules',
        gateMap: 'Venue Gate Map',
        joinQueue: 'Join Virtual Waiting Room Queue',
        zonePricingBreakdown: 'Zone Pricing Breakdown',
        priceTiersLabel: 'Price Tiers',
        overviewTab: 'Overview',
        lineupTab: 'Lineup',
        faqTab: 'FAQ',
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
        standing: 'Standing',
        seated: 'Seated',
        standingHint: 'General admission — select how many standing tickets you need.',
        maxTickets: 'Maximum {max} tickets per order.',
        selectAtLeastOne: 'Please select at least 1 ticket before proceeding.',
        soldOutError: 'Selected seats or ticket quota for this zone has sold out!',
        reservationFailed: 'Seat lock reservation failed.',
        connectionFailed: 'Unable to execute reservation request to backend server.',
        totalLockReservation: 'Total Lock Reservation',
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
        eTicketSent: 'E-Ticket Sent to Email',
        resendEmail: 'Resend E-Ticket Email',
        resendCooldown: 'Resend available in {n}s',
        resendSuccess: 'E-ticket email resent!',
    },
    admin: {
        sidebar: {
            controlModules: 'Control Modules',
            dashboard: 'Executive Dashboard',
            events: 'Events Management',
            orders: 'Order Management',
            queue: 'Queue Control Room',
            users: 'User Management',
            news: 'News & Banner CMS',
            scanner: 'Gate QR Scanner',
            payments: 'Payment Simulator',
            collapse: 'Collapse sidebar',
            expand: 'Expand sidebar',
            categories: 'Categories',
            venues: 'Venues',
            groupOverview: 'Overview',
            groupCatalog: 'Event Catalog',
            groupOrdersGate: 'Orders & Gate',
            groupUsers: 'User Management',
            groupContent: 'Content',
            groupDanger: 'Danger Zone & System',
        },
        dangerZone: {
            flushCacheLabel: 'Flush Redis Cache',
            flushCacheDesc: 'Clears cache:* read-through keys only. Seat locks, queues, and holds are untouched.',
            modalFlushTitle: 'Flush Redis Cache?',
            modalFlushImpact:
                'This action will purge all static read-through caches (cache:*). Live seat locks, virtual queues, and ticket holds will NOT be affected.',
            typeToConfirm: 'Type {code} to confirm',
            confirmPlaceholder: 'Type the confirmation code…',
            confirmAction: 'Confirm Action',
            cancel: 'Cancel',
            flushSuccess: 'Cache flushed successfully.',
            flushError: 'Failed to flush cache.',
        },
        header: {
            exitBackstage: 'Exit Backstage',
            viewPublicSite: 'View Public Site',
            systemSettings: 'System Settings',
            online: 'Online',
        },
        common: {
            search: 'Search',
            actions: 'Actions',
            viewDetails: 'View Details',
            configureSeats: 'Configure Seats',
            prewarmStock: 'Pre-warm Stock to Redis',
            createEvent: 'Create Event',
            allStatuses: 'All',
            noResults: 'No results match this filter yet.',
            saveChanges: 'Save Changes',
            saved: 'Saved',
        },
        events: {
            title: 'Events Management',
            subtitle: 'Track ticket sales, revenue, and zone capacity across every event',
            columnEvent: 'Event',
            columnVenue: 'Venue',
            columnDate: 'Date',
            columnStatus: 'Status',
            columnSales: 'Sales',
            columnRevenue: 'Revenue',
            statusUpcoming: 'Upcoming',
            statusPreWaiting: 'Pre-Waiting',
            statusLive: 'Live',
            statusEnded: 'Ended',
        },
        categories: {
            title: 'Category Management',
            subtitle: 'Create, rename, and remove event categories',
        },
        venues: {
            title: 'Venue Management',
            subtitle: 'Manage venue details, capacity, and locations',
        },
        users: {
            title: 'User & RBAC Management',
            subtitle: 'Manage roles, account status, and login audit trails',
            columnUser: 'User',
            columnTier: 'Tier',
            columnRole: 'Role',
            columnStatus: 'Status',
            columnLastLogin: 'Last Login',
            roleUser: 'User',
            roleStaffScanner: 'Staff Scanner',
            roleAdmin: 'Admin',
            statusActive: 'Active',
            statusSuspended: 'Suspended',
            auditLog: 'View Audit Log',
        },
        kpi: {
            grossRevenue: 'Gross Revenue',
            ticketsIssued: 'Tickets Issued',
            activeHolds: 'Redis Active Holds',
            scanVelocity: 'Gate Scan Velocity',
        },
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
        theme: 'ธีม',
        language: 'ภาษา',
    },
    auth: {
        login: 'เข้าสู่ระบบ',
        register: 'สมัครสมาชิก',
        logout: 'ออกจากระบบ',
        email: 'อีเมล',
        password: 'รหัสผ่าน',
        confirmPassword: 'ยืนยันรหัสผ่าน',
        showPassword: 'แสดงรหัสผ่าน',
        hidePassword: 'ซ่อนรหัสผ่าน',
        loginTitle: 'ยินดีต้อนรับกลับ',
        loginSubtitle: 'เข้าสู่ระบบเพื่อดำเนินการจองต่อ',
        loginError: 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง',
        demoHint: 'บัญชีทดลอง: user@ticketpulse.com รหัสผ่าน user123456',
        noAccount: 'ยังไม่มีบัญชี?',
        registerTitle: 'สร้างบัญชีของคุณ',
        registerSubtitle: 'สมัครสมาชิกเพื่อเข้าคิวและจองบัตร',
        registerError: 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง',
        fullName: 'ชื่อ-นามสกุล',
        phone: 'เบอร์โทรศัพท์',
        nationalId: 'เลขบัตรประชาชน / หนังสือเดินทาง',
        nationalIdHint: 'จำเป็นสำหรับการตรวจสอบที่ประตูทางเข้า — ต้องตรงกับบัตรที่แสดง ณ จุดเข้างาน',
        nationalIdOptionalHint: 'ยังไม่จำเป็นตอนนี้ — เพิ่มได้ภายหลังในหน้าตั้งค่า อีเวนต์ที่มีความต้องการสูงบางงานอาจต้องใช้ก่อนจอง',
        nationalIdInvalid: 'เลขบัตรประชาชนต้องเป็นตัวเลข 13 หลักเท่านั้น',
        optional: 'ไม่บังคับ',
        termsAgreement: 'ฉันยอมรับข้อกำหนดการให้บริการและนโยบายความเป็นส่วนตัว',
        mustAgreeToTerms: 'กรุณายอมรับข้อกำหนดการให้บริการก่อนดำเนินการต่อ',
        passwordMismatch: 'รหัสผ่านไม่ตรงกัน',
        passwordTooShort: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร',
        alreadyHaveAccount: 'มีบัญชีอยู่แล้ว?',
        mustLoginToJoinQueue: 'เข้าสู่ระบบเพื่อเข้าร่วมคิวเสมือนจริง',
        adminOnlyPortal: 'พอร์ทัลนี้สำหรับพนักงาน TicketPulse เท่านั้น',
        adminLoginTitle: 'เข้าสู่ระบบสำหรับเจ้าหน้าที่',
        adminLoginSubtitle: 'จำกัดสิทธิ์เฉพาะเจ้าหน้าที่ TicketPulse เท่านั้น',
        adminLoginCta: 'เข้าสู่หลังบ้าน',
        adminDemoHint: 'ดูข้อมูลบัญชีทดลองด้านล่าง',
        enterVerificationCode: 'กรอกรหัสยืนยัน',
        otpSentTo: 'เราส่งรหัส 6 หลักไปที่',
        invalidOtp: 'รหัสไม่ถูกต้องหรือหมดอายุ กรุณาลองใหม่อีกครั้ง',
        verifying: 'กำลังตรวจสอบ...',
        resendCode: 'ส่งรหัสอีกครั้ง',
        resendCodeIn: 'ส่งรหัสอีกครั้งใน {n} วินาที',
        resendFailed: 'ส่งรหัสอีกครั้งไม่สำเร็จ กรุณาลองใหม่อีกครั้ง',
        resendCooldownError: 'กรุณารอสักครู่ก่อนขอรหัสใหม่',
    },
    profile: {
        title: 'โปรไฟล์ของฉัน',
        editSettings: 'แก้ไขการตั้งค่า',
        member: 'สมาชิก',
        nationalId: 'เลขบัตรประชาชน',
        nationalIdNote: 'ปกปิดเพื่อความปลอดภัย — แสดงเต็มเฉพาะที่ประตูทางเข้าเท่านั้น',
        paymentMethods: 'ช่องทางการชำระเงิน',
        paymentMethodsNote: 'เชื่อมต่อไว้เพื่อชำระเงินผ่าน PromptPay ได้รวดเร็ว',
        myTicketsQuickLink: 'ดูบัตรของฉัน',
    },
    settings: {
        title: 'ตั้งค่าบัญชี',
        accountDetails: 'ข้อมูลบัญชี',
        savedMessage: 'บันทึกการเปลี่ยนแปลงเรียบร้อยแล้ว',
        emailLocked: 'อีเมลใช้สำหรับเข้าสู่ระบบ ไม่สามารถเปลี่ยนได้ที่นี่',
        emailPreferences: 'การตั้งค่าอีเมล',
        marketingEmails: 'อีเมลการตลาด',
        smsAlerts: 'แจ้งเตือน SMS เปิดจำหน่าย',
        saveChanges: 'บันทึกการเปลี่ยนแปลง',
        security: 'ความปลอดภัย',
        currentPassword: 'รหัสผ่านปัจจุบัน',
        newPassword: 'รหัสผ่านใหม่',
        passwordChanged: 'อัปเดตรหัสผ่านเรียบร้อยแล้ว',
        passwordChangeError: 'ไม่สามารถอัปเดตรหัสผ่านได้',
        changePassword: 'เปลี่ยนรหัสผ่าน',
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
        regulations: 'ข้อกำหนดและกฎ',
        gateMap: 'ผังประตูเข้างาน',
        joinQueue: 'เข้าร่วมห้องรอเสมือนจริง',
        zonePricingBreakdown: 'รายละเอียดราคาตามโซน',
        priceTiersLabel: 'ระดับราคา',
        overviewTab: 'ภาพรวม',
        lineupTab: 'ไลน์อัพ',
        faqTab: 'คำถามที่พบบ่อย',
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
        standing: 'ยืน',
        seated: 'นั่ง',
        standingHint: 'บัตรยืนทั่วไป — เลือกจำนวนบัตรยืนที่ต้องการ',
        maxTickets: 'สูงสุด {max} ใบต่อคำสั่งซื้อ',
        selectAtLeastOne: 'กรุณาเลือกอย่างน้อย 1 ใบก่อนดำเนินการต่อ',
        soldOutError: 'ที่นั่งหรือโควตาบัตรในโซนนี้ถูกจองหมดแล้ว!',
        reservationFailed: 'การล็อกที่นั่งล้มเหลว',
        connectionFailed: 'ไม่สามารถส่งคำขอจองไปยังเซิร์ฟเวอร์ได้',
        totalLockReservation: 'ยอดรวมการล็อกที่นั่ง',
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
        eTicketSent: 'ส่ง E-Ticket ไปที่อีเมลแล้ว',
        resendEmail: 'ส่ง E-Ticket อีกครั้ง',
        resendCooldown: 'ส่งอีกครั้งได้ใน {n} วินาที',
        resendSuccess: 'ส่ง E-Ticket ทางอีเมลอีกครั้งแล้ว!',
    },
    admin: {
        sidebar: {
            controlModules: 'โมดูลควบคุม',
            dashboard: 'แดชบอร์ดผู้บริหาร',
            events: 'จัดการกิจกรรม',
            orders: 'จัดการคำสั่งซื้อ',
            queue: 'ห้องควบคุมคิว',
            users: 'จัดการผู้ใช้งาน',
            news: 'จัดการข่าวและแบนเนอร์',
            scanner: 'สแกน QR ที่ประตู',
            payments: 'จำลองการชำระเงิน',
            collapse: 'ย่อแถบเมนู',
            expand: 'ขยายแถบเมนู',
            categories: 'หมวดหมู่',
            venues: 'สถานที่จัดงาน',
            groupOverview: 'ภาพรวม',
            groupCatalog: 'แคตตาล็อกกิจกรรม',
            groupOrdersGate: 'คำสั่งซื้อและประตูทางเข้า',
            groupUsers: 'จัดการผู้ใช้งาน',
            groupContent: 'เนื้อหา',
            groupDanger: 'โซนอันตรายและระบบ',
        },
        dangerZone: {
            flushCacheLabel: 'ล้างแคช Redis',
            flushCacheDesc: 'ล้างเฉพาะคีย์แคชแบบอ่าน (cache:*) เท่านั้น ไม่กระทบการล็อกที่นั่ง คิว หรือการจองชั่วคราว',
            modalFlushTitle: 'ยืนยันล้างแคช Redis?',
            modalFlushImpact:
                'การดำเนินการนี้จะล้างแคชแบบอ่านทั้งหมด (cache:*) การล็อกที่นั่ง คิวเสมือน และการจองชั่วคราวจะไม่ได้รับผลกระทบ',
            typeToConfirm: 'พิมพ์ {code} เพื่อยืนยัน',
            confirmPlaceholder: 'พิมพ์รหัสยืนยัน…',
            confirmAction: 'ยืนยันการดำเนินการ',
            cancel: 'ยกเลิก',
            flushSuccess: 'ล้างแคชสำเร็จแล้ว',
            flushError: 'ล้างแคชไม่สำเร็จ',
        },
        header: {
            exitBackstage: 'ออกจากหลังบ้าน',
            viewPublicSite: 'ดูเว็บไซต์สาธารณะ',
            systemSettings: 'ตั้งค่าระบบ',
            online: 'ออนไลน์',
        },
        common: {
            search: 'ค้นหา',
            actions: 'การดำเนินการ',
            viewDetails: 'ดูรายละเอียด',
            configureSeats: 'ตั้งค่าที่นั่ง',
            prewarmStock: 'อุ่นสต็อกเข้า Redis',
            createEvent: 'สร้างกิจกรรม',
            allStatuses: 'ทั้งหมด',
            noResults: 'ไม่พบข้อมูลตามตัวกรองนี้',
            saveChanges: 'บันทึกการเปลี่ยนแปลง',
            saved: 'บันทึกแล้ว',
        },
        events: {
            title: 'จัดการกิจกรรม',
            subtitle: 'ติดตามยอดขายบัตร รายได้ และความจุแต่ละโซนในทุกกิจกรรม',
            columnEvent: 'กิจกรรม',
            columnVenue: 'สถานที่',
            columnDate: 'วันที่',
            columnStatus: 'สถานะ',
            columnSales: 'ยอดขาย',
            columnRevenue: 'รายได้',
            statusUpcoming: 'เร็วๆ นี้',
            statusPreWaiting: 'รอเปิดจำหน่าย',
            statusLive: 'กำลังจำหน่าย',
            statusEnded: 'สิ้นสุดแล้ว',
        },
        categories: {
            title: 'จัดการหมวดหมู่',
            subtitle: 'สร้าง แก้ไข และลบหมวดหมู่กิจกรรม',
        },
        venues: {
            title: 'จัดการสถานที่จัดงาน',
            subtitle: 'จัดการรายละเอียด ความจุ และที่ตั้งของสถานที่จัดงาน',
        },
        users: {
            title: 'จัดการผู้ใช้งานและสิทธิ์',
            subtitle: 'จัดการสิทธิ์ผู้ใช้ สถานะบัญชี และประวัติการเข้าสู่ระบบ',
            columnUser: 'ผู้ใช้งาน',
            columnTier: 'ระดับสมาชิก',
            columnRole: 'สิทธิ์',
            columnStatus: 'สถานะ',
            columnLastLogin: 'เข้าสู่ระบบล่าสุด',
            roleUser: 'ผู้ใช้ทั่วไป',
            roleStaffScanner: 'เจ้าหน้าที่สแกน',
            roleAdmin: 'ผู้ดูแลระบบ',
            statusActive: 'ใช้งานอยู่',
            statusSuspended: 'ถูกระงับ',
            auditLog: 'ดูประวัติการเข้าสู่ระบบ',
        },
        kpi: {
            grossRevenue: 'รายได้รวม',
            ticketsIssued: 'บัตรที่ออกแล้ว',
            activeHolds: 'การจองชั่วคราวใน Redis',
            scanVelocity: 'อัตราการสแกนที่ประตู',
        },
    },
};

export const DICTIONARIES: Record<Lang, Dictionary> = { en, th };
