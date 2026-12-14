import { Component, OnInit, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { KanbanService } from '../../services/kanban.service';

@Component({
  selector: 'app-board',
  standalone: true,
  imports: [CommonModule, DragDropModule],
  templateUrl: './board.component.html',
  styleUrls: ['./board.component.scss']
})
export class BoardComponent implements OnInit {
  boardLists: any[] = [];
  boardId = '';

  constructor(
    private kanbanService: KanbanService,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadBoardData();
    }
  }

  loadBoardData(): void {
    this.kanbanService.getBoards().subscribe(boards => {
      if (boards && boards.length > 0) {
        this.boardId = boards[0]._id;

        this.kanbanService.getListsByBoard(this.boardId).subscribe(lists => {
          this.boardLists = lists.sort((a: any, b: any) => a.position - b.position);
          this.cdr.detectChanges();

          this.boardLists.forEach(list => {
            this.kanbanService.getCardsByList(list._id).subscribe(cards => {
              list.cards = cards.sort((a: any, b: any) => a.position - b.position);
              this.cdr.detectChanges();
            });
          });
        });
      }
    });
  }

  drop(event: CdkDragDrop<any[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );

      const movedCard = event.container.data[event.currentIndex];
      const newListId = event.container.id;

      const updateData = {
        listId: newListId,
        position: event.currentIndex
      };

      this.kanbanService.updateCard(movedCard._id, updateData).subscribe(res => {
        console.log('Tarjeta guardada en base de datos:', res);
      });
    }
  }
}