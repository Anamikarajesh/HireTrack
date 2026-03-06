import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Stats {
    total_jobs: number;
    status_breakdown: { [key: string]: number };
    source_breakdown: { [key: string]: number };
    response_rate: number;
    total_interviews: number;
    upcoming_deadlines: {
        id: number;
        company: string;
        role: string;
        deadline: string;
        status: string;
    }[];
}

@Injectable({ providedIn: 'root' })
export class StatsService {
    private apiUrl = `${environment.apiUrl}/stats`;

    constructor(private http: HttpClient) { }

    getStats(): Observable<Stats> {
        return this.http.get<Stats>(this.apiUrl);
    }
}
