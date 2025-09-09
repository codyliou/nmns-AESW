import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute, ParamMap } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { AuthenticationService } from '../../common/authenticationService';
import { LoadingService } from '../../common/commonService';
import { environment } from '../../environments/environment';
import { orderBy } from 'lodash';
import { switchMap } from 'rxjs/operators';
import { CoreService } from '../../common/coreService';

@Component({
    selector: 'app-topic-note',
    templateUrl: './topic-note.component.html',
    styleUrls: ['./topic-note.component.scss']
})
export class TopicNoteComponent implements OnInit {

    data: any = {};

    constructor(
        private router: Router,
        private http: HttpClient,
        private service: CoreService,
        private auth: AuthenticationService,
        private loading: LoadingService,
        private route: ActivatedRoute,
    ) { }

    async ngOnInit() {
        this.loading.setIsLoading$(true);
        this.route.paramMap.pipe(
            switchMap((params: ParamMap) => this.service.post(`TopicNote`, {
                ticket: this.auth.getTicket(),
                NoteId: params.get('noteId'),
            }))
        ).subscribe(result => {
            this.data = result[0];
            this.loading.setIsLoading$(false);
        });
    }

    close() {
        window.close();
    }


}
