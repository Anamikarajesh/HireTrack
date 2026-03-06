import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Profile {
    id: number;
    user_id: number;
    skills: string[];
    preferred_roles: string[];
    experience_level: string;
    locations: string[];
    min_salary?: number;
    resume_summary?: string;
    created_at?: string;
}

export interface ProfileCreate {
    skills: string[];
    preferred_roles: string[];
    experience_level: string;
    locations: string[];
    min_salary?: number;
    resume_summary?: string;
}

@Injectable({ providedIn: 'root' })
export class ProfileService {
    private apiUrl = `${environment.apiUrl}/profile`;

    constructor(private http: HttpClient) { }

    getProfile(): Observable<Profile> {
        return this.http.get<Profile>(this.apiUrl);
    }

    saveProfile(data: ProfileCreate): Observable<Profile> {
        return this.http.post<Profile>(this.apiUrl, data);
    }
}
