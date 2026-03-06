import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { JobService, Job, JobCreate } from '../../core/services/job.service';

interface KanbanColumn {
    id: string;
    title: string;
    icon: string;
    jobs: Job[];
}

@Component({
    selector: 'app-tracker',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, DragDropModule, MatCardModule, MatIconModule,
        MatButtonModule, MatDialogModule, MatInputModule, MatSelectModule, MatSnackBarModule],
    templateUrl: './tracker.component.html',
    styleUrl: './tracker.component.css'
})
export class TrackerComponent implements OnInit {
    columns: KanbanColumn[] = [
        { id: 'saved', title: 'Saved', icon: 'bookmark', jobs: [] },
        { id: 'applied', title: 'Applied', icon: 'send', jobs: [] },
        { id: 'interview', title: 'Interview', icon: 'groups', jobs: [] },
        { id: 'offer', title: 'Offer', icon: 'star', jobs: [] },
        { id: 'rejected', title: 'Rejected', icon: 'close', jobs: [] },
    ];

    showAddForm = false;
    newJob: JobCreate = { company: '', role: '', source: 'manual', status: 'saved' };
    loading = true;

    connectedLists: string[] = [];

    constructor(
        private jobService: JobService,
        private snackBar: MatSnackBar
    ) {
        this.connectedLists = this.columns.map(c => 'list-' + c.id);
    }

    ngOnInit() {
        this.loadJobs();
    }

    loadJobs() {
        this.loading = true;
        this.jobService.getJobs().subscribe({
            next: (jobs) => {
                this.columns.forEach(col => col.jobs = []);
                jobs.forEach(job => {
                    const col = this.columns.find(c => c.id === job.status);
                    if (col) col.jobs.push(job);
                });
                this.loading = false;
            },
            error: () => this.loading = false
        });
    }

    drop(event: CdkDragDrop<Job[]>, targetStatus: string) {
        if (event.previousContainer === event.container) return;

        const job = event.previousContainer.data[event.previousIndex];

        // Optimistic update
        event.previousContainer.data.splice(event.previousIndex, 1);
        event.container.data.splice(event.currentIndex, 0, job);
        job.status = targetStatus;

        this.jobService.updateJobStatus(job.id, targetStatus).subscribe({
            next: () => this.snackBar.open(`Moved to ${targetStatus}`, '', { duration: 1500 }),
            error: () => {
                this.loadJobs(); // Revert on error
                this.snackBar.open('Failed to update', 'Close', { duration: 3000 });
            }
        });
    }

    addJob() {
        if (!this.newJob.company || !this.newJob.role) return;

        this.jobService.createJob(this.newJob).subscribe({
            next: (job) => {
                const col = this.columns.find(c => c.id === job.status);
                if (col) col.jobs.unshift(job);
                this.showAddForm = false;
                this.newJob = { company: '', role: '', source: 'manual', status: 'saved' };
                this.snackBar.open('Job added!', '', { duration: 2000 });
            },
            error: () => this.snackBar.open('Failed to add job', 'Close', { duration: 3000 })
        });
    }

    deleteJob(job: Job, event: Event) {
        event.stopPropagation();
        this.jobService.deleteJob(job.id).subscribe({
            next: () => {
                const col = this.columns.find(c => c.id === job.status);
                if (col) col.jobs = col.jobs.filter(j => j.id !== job.id);
                this.snackBar.open('Job removed', '', { duration: 2000 });
            }
        });
    }

    getDaysUntilDeadline(deadline: string): number {
        return Math.ceil((new Date(deadline).getTime() - Date.now()) / 86400000);
    }
}
