import { Component, OnInit } from '@angular/core';
import { CoreService } from '../../common/coreService';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { switchMap } from 'rxjs/operators';

@Component({
    selector: 'app-topic-view',
    templateUrl: './topic-view.component.html',
    styleUrls: ['./topic-view.component.scss']
})
export class TopicViewComponent implements OnInit {

    data:any = {};

    constructor(
        private http: CoreService,
        private route: ActivatedRoute,
    ) { }

    ngOnInit() {
        this.route.paramMap.pipe(
            switchMap((params: ParamMap) => this.http.post(`Topic`, {
                TopicId: params.get('id'),
            }))
        ).subscribe(result => {
            this.data = result;
        });
    }

    close() {
        window.close();
    }

}
