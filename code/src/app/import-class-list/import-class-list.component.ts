import { Component, OnInit, ViewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthenticationService } from '../../common/authenticationService';
import { Route, ActivatedRoute, Router } from '@angular/router';
import { CoreService } from '../../common/coreService';
import { LoadingService } from '../../common/commonService';
import { map, assign, find } from 'lodash';

declare var $;

const idNumberRequiredMessage = '缺少身份證字號';
const idNumberRepeatMessage = '身份證字號重複';
const idNumberFormatErrorMessage = '需提供符合驗證規則的身份證字號';
const nameRequiredMessage = '缺少姓名';
const nameOverTwentyLengthMessage = '姓名長度限制為20';
const nickNameRequiredMessage = '缺少暱稱';
const nickNameOverTwentyLengthMessage = '暱稱長度限制為20';
const genderRequiredMessage = '缺少性別(M：男 / F：女)';
const birthdayRequiredMessage = '缺少生日';
const birthdayFormatErrorMessage = '需提供符合驗證規則的生日(格式YYYY/MM/DD)';
const emailRequiredMessage = '缺少信箱或格式錯誤';
const emailOver300LengthMessage = '信箱長度限制為300或格式錯誤';
//const birthdayRegular = /([20,19]\d{2})\/(\d{2})\/(\d{2})/;
const birthdayRegular = /(((20[012]\d|19\d\d)|(1\d|2[0123]))\/((0[0-9])|(1[012]))\/((0[1-9])|([12][0-9])|(3[01])))/;
const dateFormator = (date: string) => {
  const d = new Date(date);
  var mm = d.getMonth() + 1; // getMonth() is zero-based
  var dd = d.getDate();

  return [d.getFullYear(),
  (mm > 9 ? '' : '0') + mm,
  (dd > 9 ? '' : '0') + dd
  ].join('/');
}

class ImportStudent {

  constructor(student: string) {
    let columns = student.split(',');
    this.idNumber = columns[0];
    this.name = columns[1];
    // this.nickName = columns[2];
    this.gender = columns[2] as 'F' | 'M';
    this.birthday = columns[3];
    this.email = columns[4];

    this.initErrorMessage();
  }

  idNumber: string;
  nickName: string;
  name: string;
  gender?: 'F' | 'M';
  birthday: string;
  email: string;
  errorMessage: string[] = [];

  initErrorMessage() {
    if (!this.idNumber) this.errorMessage.push(idNumberRequiredMessage);
    if (!idNumberFormatValidator(this.idNumber)) this.errorMessage.push(idNumberFormatErrorMessage);
    if (!this.name) this.errorMessage.push(nameRequiredMessage);
    if (this.name && this.name.length > 20) this.errorMessage.push(nameOverTwentyLengthMessage);
    // if(!this.nickName) this.errorMessage.push(nickNameRequiredMessage);
    // if(this.nickName && this.nickName.length > 20) this.errorMessage.push(nickNameOverTwentyLengthMessage);
    if (!this.gender) this.errorMessage.push(genderRequiredMessage);
    if (this.gender && 'MF'.indexOf(this.gender) === -1) this.errorMessage.push(genderRequiredMessage);
    if (!this.birthday) this.errorMessage.push(birthdayRequiredMessage);
    if (!birthdayRegular.test(dateFormator(this.birthday))) this.errorMessage.push(birthdayFormatErrorMessage);
    if (!this.email) this.errorMessage.push(emailRequiredMessage);
    if (this.email && this.email.length > 300) this.errorMessage.push(emailOver300LengthMessage);
    if (this.email && this.email.length < 8) this.errorMessage.push(emailRequiredMessage);
  }
}

const idNumberFormatValidator = (id: string): boolean => {
  const tab = "ABCDEFGHJKLMNPQRSTUVXYWZIO"
  const A1 = new Array(1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3);
  const A2 = new Array(0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5);
  const Mx = new Array(9, 8, 7, 6, 5, 4, 3, 2, 1, 1);

  if (id.length != 10) return false;
  let i = tab.indexOf(id.charAt(0));
  if (i == -1) return false;
  let sum = A1[i] + A2[i] * 9;

  for (i = 1; i < 10; i++) {
    let v = parseInt(id.charAt(i));
    if (isNaN(v)) return false;
    sum = sum + v * Mx[i];
  }
  if (sum % 10 != 0) return false;
  return true;
}

@Component({
  selector: 'app-import-class-list',
  templateUrl: './import-class-list.component.html',
  styleUrls: ['./import-class-list.component.scss']
})
export class ImportClassListComponent implements OnInit {

  agree = false;
  data: any[] = [];
  schoolCount: string;
  successResult: string = '';

  @ViewChild('file')
  file;

  constructor(
    private http: CoreService,
    private auth: AuthenticationService,
    private route: ActivatedRoute,
    private router: Router,
    private loading: LoadingService,
  ) { }

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      this.schoolCount = params.get('schoolCount');
    });
  }

  upload(files) {
    if (files && files.length > 0) {
      let file: File = files.item(0);
      let reader: FileReader = new FileReader();
      reader.readAsText(file, 'big5');
      reader.onload = (e) => {
        let csv: string = reader.result as string;
        let csvStringArray = csv
          .split('\n')
          .filter(s => {
            return s.trim().length;
          })
          .map(s => new ImportStudent(s));

        csvStringArray.shift();
        this.data = csvStringArray;
        this.data.forEach(e => {
          e.birthday = e.birthday.replace(/\-/g, '/');
        });

        this.file.nativeElement.value = null;
      }
    }
  }

  import() {
    if (!this.agree) {
      alert('請勾選【意科博館會員隱私權及資訊安全政策與服務條款】!');
      return;
    }

    if (this.data.filter(s => s.errorMessage.length).length > 0) {
      alert('請先上傳檔案才能送出上傳資料!');
      return;
    }

    this.loading.setIsLoading$(true);
    // console.log(this.data);


    this.http.post('SchoolClassStudentImport', {
        ticket: this.auth.getTicket(),
        SchoolCount: this.schoolCount,
        items: this.data,
    }).subscribe((result: any) => {
        // setTimeout(() => {
        //     $('#successResult').modal('hide');
        //     this.router.navigateByUrl(`/class-list-imported/${ this.schoolCount }`);
        // }, 3000);
        $('#successResult').modal('toggle');

        this.data = map(this.data, (obj) => {
            const item = find(result.items, { idNumber: obj.idNumber });

            if (item) {
                obj.resultMessage = item.resultMessage;
                obj.isSuccess = item.resultMessage.indexOf('新建帳號') > -1;
            }

            return obj;
        });


        this.loading.setIsLoading$(false);
    });
  }
}
