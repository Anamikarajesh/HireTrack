import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { JobService, Job } from '../../core/services/job.service';
import { InterviewService, Interview } from '../../core/services/interview.service';

@Component({
    selector: 'app-job-detail',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule, MatCardModule, MatIconModule,
        MatButtonModule, MatInputModule, MatChipsModule, MatSnackBarModule],
    templateUrl: './job-detail.component.html',
    styleUrl: './job-detail.component.css'
})
export class JobDetailComponent implements OnInit {
    job: Job | null = null;
    interviews: Interview[] = [];
    editing = false;
    editData: Partial<Job> = {};
    loading = true;

    showInterviewForm = false;
    newInterview: Partial<Interview> = { round_name: '', outcome: 'pending' };

    statuses = ['saved', 'applied', 'interview', 'offer', 'rejected'];

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private jobService: JobService,
        private interviewService: InterviewService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit() {
        const id = Number(this.route.snapshot.paramMap.get('id'));
        this.loadJob(id);
        this.loadInterviews(id);
    }

    loadJob(id: number) {
        this.jobService.getJob(id).subscribe({
            next: (job) => { this.job = job; this.loading = false; },
            error: () => { this.router.navigate(['/tracker']); }
        });
    }

    loadInterviews(jobId: number) {
        this.interviewService.getInterviews(jobId).subscribe({
            next: (interviews) => this.interviews = interviews
        });
    }

    startEdit() {
        this.editing = true;
        this.editData = { ...this.job };
    }

    saveEdit() {
        if (!this.job) return;
        this.jobService.updateJob(this.job.id, this.editData).subscribe({
            next: (updated) => {
                this.job = updated;
                this.editing = false;
                this.snackBar.open('Job updated', '', { duration: 2000 });
            }
        });
    }

    changeStatus(status: string) {
        if (!this.job) return;
        this.jobService.updateJobStatus(this.job.id, status).subscribe({
            next: (updated) => {
                this.job = updated;
                this.snackBar.open(`Status: ${status}`, '', { duration: 1500 });
            }
        });
    }

    addInterview() {
        if (!this.job || !this.newInterview.round_name) return;
        this.interviewService.createInterview(this.job.id, this.newInterview).subscribe({
            next: (interview) => {
                this.interviews.push(interview);
                this.showInterviewForm = false;
                this.newInterview = { round_name: '', outcome: 'pending' };
                this.snackBar.open('Interview added', '', { duration: 2000 });
            }
        });
    }

    deleteJob() {
        if (!this.job) return;
        this.jobService.deleteJob(this.job.id).subscribe({
            next: () => {
                this.snackBar.open('Job deleted', '', { duration: 2000 });
                this.router.navigate(['/tracker']);
            }
        });
    }

    getStatusColor(status: string): string {
        const colors: Record<string, string> = {
            saved: '#818cf8', applied: '#6366f1', interview: '#a78bfa',
            offer: '#4ade80', rejected: '#f87171'
        };
        return colors[status] || '#818cf8';
    }

    getOutcomeIcon(outcome: string): string {
        if (outcome === 'passed') return 'check_circle';
        if (outcome === 'failed') return 'cancel';
        return 'pending';
    }
}
