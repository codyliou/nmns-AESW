import { Component, OnInit } from '@angular/core';
import { CoreService } from '../../common/coreService';
import { uniqBy } from 'lodash';
import { LoadingService } from '../../common/commonService';

@Component({
    selector: 'app-video-list',
    templateUrl: './video-list.component.html',
    styleUrls: ['./video-list.component.scss']
})
export class VideoListComponent implements OnInit {

	public data: any[];
	public tags: any[];
	public currentTag;
    
    constructor(
        private http: CoreService,
        private loading: LoadingService,
    ) { }

    async ngOnInit() {
        this.loading.setIsLoading$(true);

        this.data = await this.http.get('Video').toPromise() as any[];
        this.tags = uniqBy(this.data.map(item => { return { id: item.ServiceId, name: item.ServiceTitle } }), 'id');
        this.currentTag = this.tags.length > 0 ? this.tags[0].id : '';

        this.loading.setIsLoading$(false);
    }

}
