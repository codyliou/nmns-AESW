import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs/internal/Observable';

import { environment } from './../environments/environment';
import { LoadingService } from './commonService';

export interface IRequestOptions {
    headers?: HttpHeaders;
    observe?: 'body';
    params?: HttpParams;
    reportProgress?: boolean;
    responseType?: 'json';
    withCredentials?: boolean;
    body?: any;
}

export function coreServiceCreator(
    http: HttpClient,
) {
    return new CoreService(http);
}

@Injectable()
export class CoreService {
    
    constructor(
        private http: HttpClient,
    ) {}

    /**
     * GET request
     * @param {string} endPoint it doesn't need / in front of the end point
     * @param {IRequestOptions} options options of the request like headers, body, etc.
     * @returns {Observable<T>}
     */
    public get<T>(endPoint: string, options?: IRequestOptions): Observable<T> {
        return this.http.get<T>(`${environment.apiBaseUrl}${endPoint}`, options);
    }

    /**
     * POST request
     * @param {string} endPoint end point of the api
     * @param {Object} params body of the request.
     * @param {IRequestOptions} options options of the request like headers, body, etc.
     * @returns {Observable<T>}
     */
    public post<T>(endPoint: string, params, options?: IRequestOptions): Observable<T> {
        if(!params.ticket) delete params.ticket;

        let option = options || {
            headers: new HttpHeaders({'content-Type': 'text/plain'}),
        };
        return this.http.post<T>(`${environment.apiBaseUrl}${endPoint}`, params, option);
    }

    public upload(endPoint: string, params) {
        if(!params.ticket) delete params.ticket;
        let option = {
            headers: new HttpHeaders({
                'data-type': 'text/plain'
            }),
            responseType: 'text' as 'text',
        };
        return this.http.post(`${environment.apiBaseUrl}${endPoint}`, params, option);
    }

    /**
     * PUT request
     * @param {string} endPoint end point of the api
     * @param {Object} params body of the request.
     * @param {IRequestOptions} options options of the request like headers, body, etc.
     * @returns {Observable<T>}
     */
    public put<T>(endPoint: string, params, options?: IRequestOptions): Observable<T> {
        if(!params.ticket) delete params.ticket;
        return this.http.put<T>(`${environment.apiBaseUrl}${endPoint}`, params, options);
    }

    /**
     * DELETE request
     * @param {string} endPoint end point of the api
     * @param {IRequestOptions} options options of the request like headers, body, etc.
     * @returns {Observable<T>}
     */
    public delete<T>(endPoint: string, params, options?: IRequestOptions): Observable<T> {
        const headers = new HttpHeaders({'content-Type': 'text/plain'});
        if(!params.ticket) delete params.ticket;
        return this.http.request<T>('delete', `${environment.apiBaseUrl}${endPoint}`, {
            headers: headers,
            ...options,
            body: params,
        });
        // return this.http.delete<T>(`${environment.apiBaseUrl}${endPoint}`, options);
    }
}