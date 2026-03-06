import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Interview {
    id: number;
    job_id: number;
    round_name: string;
    date?: string;
    interviewer?: string;
    outcome?: string;
    prep_notes?: string;
}

@Injectable({ providedIn: 'root' })
export class InterviewService {
    private apiUrl = environment.apiUrl;

    constructor(private http: HttpClient) { }

    getInterviews(jobId: number): Observable<Interview[]> {
        return this.http.get<Interview[]>(`${this.apiUrl}/jobs/${jobId}/interviews`);
    }

    createInterview(jobId: number, data: Partial<Interview>): Observable<Interview> {
        return this.http.post<Interview>(`${this.apiUrl}/jobs/${jobId}/interviews`, data);
    }

    updateInterview(interviewId: number, data: Partial<Interview>): Observable<Interview> {
        return this.http.put<Interview>(`${this.apiUrl}/interviews/${interviewId}`, data);
    }
}
