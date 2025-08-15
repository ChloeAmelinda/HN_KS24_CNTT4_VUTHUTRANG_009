class User {
    id: string;
    name: string;
    email: string;
    phone: string;
    purchasedCourses: string[];
    discounts: string[];

    constructor(id: string, name: string, email: string, phone: string, purchasedCourses: string[] = [], discounts: string[] = []) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.purchasedCourses = purchasedCourses;
        this.discounts = discounts;
    }

    getDetails(): string {
        return `Id: ${this.id} - Name: ${this.name} - Email: ${this.email} - Phone: ${this.phone} - Purchased Courses: ${this.purchasedCourses || "None"} - Discounts: ${this.discounts || "None"}`;
    }

    buyCourse(course: string): void {
        this.purchasedCourses.push(course);
        console.log("Đã mua khóa học");
    }
}

abstract class Course {
    courseId: string;
    courseName: string;
    price: number;
    duration: number;
    students: number;

    constructor(courseId: string, courseName: string, price: number, duration: number, students: number = 0) {
        this.courseId = courseId;
        this.courseName = courseName;
        this.price = price;
        this.duration = duration;
        this.students = students;
    }

    displayCourse(): string {
        return `ID: ${this.courseId} - Name: ${this.courseName} - Price: ${this.price} - Duration: ${this.duration} - Students: ${this.students}`;
    }

    getCourse(discount?: number): string {
        this.students += 1;
        const finalPrice = discount ? this.price * (1 - discount / 100) : this.price;
        return `Course ${this.courseName} purchased for ${finalPrice} units.`;
    }

    abstract getCertificate(): string;
    abstract getRefundPolicy(): string;
}

class FreeCourse extends Course {
    constructor(courseId: string, courseName: string, duration: number, students: number = 0) {
        super(courseId, courseName, 0, duration, students);
    }

    getCertificate(): string {
        return `Miễn phí, không có chứng chỉ cho khóa ${this.courseName}`;
    }

    getRefundPolicy(): string {
        return `Không có chính sách hoàn tiền cho khóa ${this.courseName}`;
    }
}

class PaidCourse extends Course {
    getCertificate(): string {
        return `Phải trả phí, có cấp chứng chỉ cho khóa ${this.courseName}`;
    }

    getRefundPolicy(): string {
        return `Chính sách hoàn tiền: Hoàn lại nếu thời gian học dưới 2h cho khóa ${this.courseName}`;
    }
}

interface Discount {
    code: string;
    value: number;
}

class CourseManager {
    courses: Course[];
    users: User[];
    discounts: Discount[];

    constructor(courses: Course[] = [], users: User[] = [], discounts: Discount[] = []) {
        this.courses = courses;
        this.users = users;
        this.discounts = discounts;
    }

    addCourse(type: "free" | "paid", courseName: string, coursePrice: number, courseDuration: number): void {
        const courseId = `${this.courses.length + 1}`;
        let course: Course;
        if (type === "free") {
            course = new FreeCourse(courseId, courseName, courseDuration);
        } else {
            course = new PaidCourse(courseId, courseName, coursePrice, courseDuration);
        }
        this.courses.push(course);
        console.log(`Khóa học ${courseName} đã được thêm thành công.`);
    }

    createUser(name: string, email: string, phone: string): void {
        const id = `U${this.users.length + 1}`;
        const user = new User(id, name, email, phone);
        this.users.push(user);
        console.log(`Người dùng ${name} đã được tạo thành công.`);
    }

    createNewDiscount(discountCode: string, discountValue: number): void {
        this.discounts.push({ code: discountCode, value: discountValue });
        console.log(`Mã giảm giá ${discountCode} (${discountValue}%) đã được tạo.`);
    }

    handleBuyCourse(userId: string, courseId: string): string {
        const user = this.users.find(u => u.id === userId);
        const course = this.courses.find(c => c.courseId === courseId);

        if (!user || !course) {
            return "Người dùng hoặc khóa học không tồn tại.";
        }

        if (user.purchasedCourses.includes(courseId)) {
            return "Người dùng đã mua khóa học này.";
        }

        const userDiscounts = this.discounts.filter(d => user.discounts.includes(d.code));
        const maxDiscount = userDiscounts.length > 0 ? Math.max(...userDiscounts.map(d => d.value)) : 0;
        user.buyCourse(courseId);
        return course.getCourse(maxDiscount);
    }

    handleRefundCourse(userId: string, courseId: string): string {
        const user = this.users.find(u => u.id === userId);
        const course = this.courses.find(c => c.courseId === courseId);

        if (!user || !course) {
            return "Người dùng hoặc khóa học không tồn tại.";
        }

        if (!user.purchasedCourses.includes(courseId)) {
            return "Người dùng chưa mua khóa học này.";
        }

        if (course instanceof PaidCourse && course.duration < 2) {
            user.purchasedCourses = user.purchasedCourses.filter(c => c !== courseId);
            course.students--;
            return `Hoàn tiền thành công cho khóa ${course.courseName}.`;
        } else {
            return course.getRefundPolicy();
        }
    }

    calculateTotalRevenue(): number {
        return this.courses.reduce((total, course) => {
            if (course instanceof PaidCourse) {
                return total + course.price * course.students;
            }
            return total;
        }, 0);
    }
}

const courseManager = new CourseManager();

function showMenu(): void {
    console.log(`
                 Menu
    1. Thêm người dùng
    2. Thêm khóa học
    3. Thêm mã giảm giá
    4. Mua khóa học
    5. Hoàn tiền khóa học
    6. Tính tổng doanh thu từ các khóa học đã bán
    7. Thoát chương trình
    `);
}

function menu(): void {
    while (true) {
        showMenu();
        const choice = prompt(`
                 Menu
    1. Thêm người dùng
    2. Thêm khóa học
    3. Thêm mã giảm giá
    4. Mua khóa học
    5. Hoàn tiền khóa học
    6. Tính tổng doanh thu từ các khóa học đã bán
    7. Thoát chương trình
    Lựa chọn của bạn (1-7): `);

        if (!choice) {
            console.log("Chọn lại .");
            continue;
        }

        switch (choice) {
            case "1": {
                const name = prompt("Nhập tên người dùng: ");
                if (!name || !name.trim()) {
                    console.log("Nhập lại ");
                    break;
                }
                const email = prompt("Nhập email người dùng: ");
                if (!email || !email.includes("@")) {
                    console.log("Email không hợp lệ.Nhập lại ");
                    break;
                }
                const phone = prompt("Nhập số điện thoại người dùng: ");
                if (!phone || !phone.match(/^\d+$/)) {
                    console.log("Số điện thoại không hợp lệ.Nhập lại ");
                    break;
                }
                courseManager.createUser(name, email, phone);
                break;
            }
            case "2": {
                const type = prompt("Nhập loại khóa học (free/paid): ");
                if (type !== "free" && type !== "paid") {
                    console.log("Nhập lại ");
                    break;
                }
                const name = prompt("Nhập tên khóa học: ");
                if (!name || !name.trim()) {
                    console.log("Tên khóa học không được trống.");
                    break;
                }
                let price = 0;
                if (type === "paid") {
                    const priceInput = prompt("Nhập giá khóa học: ");
                    price = parseInt(priceInput);
                    if (isNaN(price) || price < 0) {
                        console.log("Nhập lại ");
                        break;
                    }
                }
                const durationInput = prompt("Nhập thời lượng khóa học (giờ): ");
                const duration = parseFloat(durationInput);
                if (isNaN(duration) || duration <= 0) {
                    console.log("Nhập lại ");
                    break;
                }
                courseManager.addCourse(type, name, price, duration);
                break;
            }
            case "3": {
                const code = prompt("Nhập mã giảm giá: ");
                if (!code || !code.trim()) {
                    console.log("Mã giảm giá không được trống.");
                    break;
                }
                const valueInput = prompt("Nhập giá trị giảm giá (%): ");
                const value = parseInt(valueInput);
                if (isNaN(value) || value < 0 || value > 100) {
                    console.log("Nhập lại ");
                    break;
                }
                courseManager.createNewDiscount(code, value);
                break;
            }
            case "4": {
                const userId = prompt("Nhập ID người dùng: ");
                if (!userId || !userId.startsWith("U")) {
                    console.log("ko hợp lệ ");
                    break;
                }
                const courseId = prompt("Nhập ID khóa học: ");
                if (!courseId || !courseId.startsWith("C")) {
                    console.log("không hợp lệ");
                    break;
                }
                console.log(courseManager.handleBuyCourse(userId, courseId));
                break;
            }
            case "5": {
                const userId = prompt("Nhập ID người dùng: ");
                if (!userId || !userId.startsWith("U")) {
                    console.log("không hợp lệ.");
                    break;
                }
                const courseId = prompt("Nhập ID khóa học: ");
                if (!courseId || !courseId.startsWith("C")) {
                    console.log("không hợp lệ.");
                    break;
                }
                console.log(courseManager.handleRefundCourse(userId, courseId));
                break;
            }
            case "6": {
                const revenue = courseManager.calculateTotalRevenue();
                console.log(`Tổng doanh thu từ các khóa học đã bán: ${revenue}`);
                break;
            }
            case "7": {
                console.log("Bye T~T ");
                return;
            }
            default: {
                console.log(" không hợp lệ");
            }
        }
    }
}

menu();