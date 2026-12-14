import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class KanbanService {
  private apiUrl = 'https://kanban-api-zxz3.onrender.com/api';

  constructor(private http: HttpClient) { }

  getBoards(): Observable<any> {
    return this.http.get(`${this.apiUrl}/boards`);
  }

  getListsByBoard(boardId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/lists/${boardId}`);
  }

  getCardsByList(listId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/cards/${listId}`);
  }

  createCard(data: { title: string; description: string; listId: string; position: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/cards`, data);
  }

  updateCard(cardId: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/cards/${cardId}`, data);
  }

  deleteCard(cardId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/cards/${cardId}`);
  }
}