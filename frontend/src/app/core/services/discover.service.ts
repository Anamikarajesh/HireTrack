import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface DiscoveredJob {
    id: number;
    user_id: number;
    company: string;
    role: string;
    url?: string;
    location?: string;
    match_reason?: string;
    match_score?: number;
    searched_at?: string;
    dismissed: boolean;
}

@Injectable({ providedIn: 'root' })
export class DiscoverService {
    private apiUrl = `${environment.apiUrl}/discover`;

    constructor(private http: HttpClient) { }

    discoverJobs(): Observable<DiscoveredJob[]> {
        return this.http.post<DiscoveredJob[]>(this.apiUrl, {});
    }

    saveJob(discoveredJobId: number): Observable<any> {
        return this.http.post(`${this.apiUrl}/save`, { discovered_job_id: discoveredJobId });
    }

    dismissJob(discoveredJobId: number): Observable<any> {
        return this.http.post(`${this.apiUrl}/dismiss`, { discovered_job_id: discoveredJobId });
    }
}
