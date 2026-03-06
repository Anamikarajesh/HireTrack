import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Job {
    id: number;
    user_id: number;
    company: string;
    role: string;
    jd_url?: string;
    source: string;
    salary_range?: string;
    location?: string;
    status: string;
    deadline?: string;
    date_added?: string;
    resume_version_sent?: string;
    notes?: string;
}

export interface JobCreate {
    company: string;
    role: string;
    jd_url?: string;
    source?: string;
    salary_range?: string;
    location?: string;
    status?: string;
    deadline?: string;
    resume_version_sent?: string;
    notes?: string;
}

@Injectable({ providedIn: 'root' })
export class JobService {
    private apiUrl = `${environment.apiUrl}/jobs`;

    constructor(private http: HttpClient) { }

    getJobs(status?: string): Observable<Job[]> {
        const params = status ? { status } : {};
        return this.http.get<Job[]>(this.apiUrl, { params });
    }

    getJob(id: number): Observable<Job> {
        return this.http.get<Job>(`${this.apiUrl}/${id}`);
    }

    createJob(job: JobCreate): Observable<Job> {
        return this.http.post<Job>(this.apiUrl, job);
    }

    updateJob(id: number, data: Partial<Job>): Observable<Job> {
        return this.http.put<Job>(`${this.apiUrl}/${id}`, data);
    }

    updateJobStatus(id: number, status: string): Observable<Job> {
        return this.http.patch<Job>(`${this.apiUrl}/${id}/status`, { status });
    }

    deleteJob(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
