export class Response {
    Success: boolean;
    Message: string;
}

export class User {
    FirstLogin: boolean;
    nickname?: string;
    userId?: string;
    sysid: string;
    name: string;
    UserType: string;
    BlackList?: boolean;
    Identity?: number;
    email?: string;
    mobilePhone?: string;
    ScheduleId?: string;
    SchoolClassId?: string;
    CaptainStudent?: number;
}

export class News {
    NewsId: string;
    Title: string;
    ImageCover: string;
    Introduction: string;
    Description: string;  
    CreateTime: string;
    Image: any[]
}

export class DistributionResponseModel {
    Schedule?: Schedule;
    SchoolClass?: SchoolClass;
    Distribution?: Distribution[];
}

export class Schedule {
    ScheduleId: string;
    LearningFormId: string;
    Title: string;
    Topic: any[];
    topic: any[];
}

export class SchoolClass {
    SchoolClassId: string;
    GrouptCount: number;
    GroupCount: number;
    SchoolName?: string;
    SchoolCity?: string;
    SchoolDistrict?: string;
    SchoolClassName?: string;
    SchoolCount?: string;
    Grade?: string;
    TeacherTel?: string;
    TeacherEmail?: string;
    TeacherCount?: number;
    StudentCount?: number;
    StudentGroup?: any[];
    Studentgroup?: any[]; // API開發人員打錯字...配合他就改掉了...
    ScheduleId?: string;
}

export class Distribution {
    GroupNumber: number;
    Checked: boolean;
    IsOpen: boolean;
    Topic: any;
}

export class Tutorial {
    TutorialId: string;
    ServiceId: string;
    ServiceTitle: string;
    TutorialType: string;
    Title: string;
    SchoolName: string;
    Teacher: string;
    Grade: string;
    TutorialPdf: string;
    CreateTime: string;
}
