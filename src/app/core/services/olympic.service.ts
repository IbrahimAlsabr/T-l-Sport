import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { Olympic } from '../models/Olympic';

@Injectable({
	providedIn: 'root',
})
export class OlympicService {
	private olympicUrl = './assets/mock/olympic.json';
	private olympics$ = new BehaviorSubject<Olympic[] | null>(null);

	constructor(private http: HttpClient) { }

	loadInitialData(): Observable<Olympic[]> {
		return this.http.get<Olympic[]>(this.olympicUrl).pipe(
			tap((value) => this.olympics$.next(value)),
			catchError((error) => {
				console.error('Error loading Olympic data:', error);
				this.olympics$.next(null);
				return throwError(() => error);
			})
		);
	}

	getOlympics(): Observable<Olympic[] | null> {
		return this.olympics$.asObservable();
	}

	getCountryById(id: number): Observable<Olympic | null> {
		return this.olympics$.pipe(
			map(olympics => olympics ? olympics.find(country => country.id === id) || null : null)
		);
	}

	getTotalJOs(): Observable<number> {
		return this.olympics$.pipe(
			map(olympics => {
				if (!olympics) return 0;
				const years = new Set<number>();
				olympics.forEach(country => {
					country.participations.forEach(participation => {
						years.add(participation.year);
					});
				});
				return years.size;
			})
		);
	}

	getTotalCountries(): Observable<number> {
		return this.olympics$.pipe(
			map(olympics => olympics ? olympics.length : 0)
		);
	}
}
