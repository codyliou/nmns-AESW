import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute, Router, ParamMap } from '@angular/router';
import { CoreService } from '../../common/coreService';
import { environment } from '../../environments/environment';
import { Tutorial } from '../../common/model';
import { AuthenticationService } from '../../common/authenticationService';
import { HttpHeaders } from '@angular/common/http';
import { LoadingService } from '../../common/commonService';

declare var $;

@Component({
    selector: 'app-report-plan-edit',
    templateUrl: './report-plan-edit.component.html',
    styleUrls: ['./report-plan-edit.component.scss']
})
export class ReportPlanEditComponent implements OnInit {

    data:any = {};
    isCreate = true;
    promiseResult: string;
    serviceList;

    @ViewChild('file')
    fileInput: ElementRef;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private http: CoreService,
        private auth: AuthenticationService,
        private loading: LoadingService,
    ) { }

    ngOnInit() {
        this.loadService();

        this.route.paramMap.subscribe((params: ParamMap) => {
            if(params.get('id')) {
                this.isCreate = false;
                this.loadData(params.get('id'));
            }
        });
    }

    loadService() {
        this.http.get<any>('Index').subscribe((result) => {
            this.serviceList = result.Service;
        });
    }

    loadData(id) {
        this.loading.setIsLoading$(true);

        if (environment.production) {
            this.http.post<Tutorial>(`Tutorial`, {
                ticket: this.auth.getTicket(),
                TutorialId: id,
            }).subscribe((result: any) => {
                const data = result.filter((item) => { return item.TutorialId === id});
                this.data = data ? data[0] : {};
            });
        } else {
            this.http.get<Tutorial>(`Tutorial`).subscribe((result: any) => {
                const data = result.filter((item) => { return item.TutorialId === id});
                this.data = data ? data[0] : {};
            });
        }

        this.loading.setIsLoading$(false);
    }

    async upload() {
        if(
            !this.data.TutorialType ||
            !this.data.ServiceId ||
            !this.data.Title ||
            !this.data.SchoolName ||
            !this.data.Teacher
        ) {
            console.log(this.data);
            $('#requiredError').modal('toggle');
            return;
        }

        this.loading.setIsLoading$(true);

        if(this.fileInput.nativeElement.files && this.fileInput.nativeElement.files.length) {
            let tutorialPdf = await this.pdfUpload(this.fileInput.nativeElement.files);
            let tutorialPdfArray = tutorialPdf.split('/');
            this.data.TutorialPdf = tutorialPdfArray[tutorialPdfArray.length - 1];
        }
        let result;

        if (environment.production) {
            result = await this.http.post<Response>(this.isCreate ? `TutorialAdd` : `TutorialEdit`, {
                ticket: this.auth.getTicket(),
                Grade: '',
                TutorialPdf: '',
                ...this.data,
            }).toPromise();
        } else {
            result = await this.http.get<Response>(`TutorialAdd`).toPromise();
        }

        this.loading.setIsLoading$(false);

        if(result.Success) {
            this.router.navigate(['/report-plan']);
        } else {
            this.promiseResult = result.Message;
            $('#promiseResult').modal('toggle');
        }
    }

    private async pdfUpload(files): Promise<string> {
        return new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            const [file] = files;
  
            if(environment.production) {
                const fd = new FormData();
                fd.append('File', file);
                this.http.upload(`TutorialFileUpload`, fd
                ).subscribe((result) => { 
                    resolve(result);
                });
            } else {
                console.log(reader.result);
                this.http
                .get<any>(`TutorialFileUpload`)
                .subscribe(({ Result }) => {
                    resolve(Result);                    
                });
            }
        });
    }

}
