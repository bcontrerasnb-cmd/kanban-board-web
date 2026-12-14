import { Component, OnInit, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { KanbanService } from '../../services/kanban.service';

@Component({
  selector: 'app-board',
  standalone: true,
  imports: [CommonModule, DragDropModule, FormsModule],
  templateUrl: './board.component.html',
  styleUrls: ['./board.component.scss']
})
export class BoardComponent implements OnInit {
  boardLists: any[] = [];
  boardId = '';
  boardTitle = 'Gestión de Proyecto Full Stack';
  isLoading = true;

  // Estado del modal Crear / Editar
  isModalOpen = false;
  modalMode: 'create' | 'edit' = 'create';
  isSaving = false;
  formCard = {
    _id: '',
    title: '',
    description: '',
    listId: ''
  };

  // Estado del modal Eliminar
  isDeleteModalOpen = false;
  cardToDelete: any = null;
  listOfCardToDelete: any = null;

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
    this.isLoading = true;
    this.kanbanService.getBoards().subscribe({
      next: (boards) => {
        if (boards && boards.length > 0) {
          this.boardId = boards[0]._id;
          this.boardTitle = boards[0].title || this.boardTitle;

          this.kanbanService.getListsByBoard(this.boardId).subscribe({
            next: (lists) => {
              this.boardLists = lists
                .sort((a: any, b: any) => a.position - b.position)
                .map((l: any) => ({ ...l, cards: [] }));
              this.isLoading = false;
              this.cdr.detectChanges();

              this.boardLists.forEach(list => {
                this.kanbanService.getCardsByList(list._id).subscribe(cards => {
                  list.cards = cards.sort((a: any, b: any) => a.position - b.position);
                  this.cdr.detectChanges();
                });
              });
            },
            error: () => {
              this.isLoading = false;
              this.cdr.detectChanges();
            }
          });
        } else {
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getTotalCards(): number {
    return this.boardLists.reduce((acc, list) => acc + (list.cards?.length || 0), 0);
  }

  openCreateModal(listId?: string): void {
    this.modalMode = 'create';
    this.formCard = {
      _id: '',
      title: '',
      description: '',
      listId: listId || (this.boardLists[0]?._id ?? '')
    };
    this.isModalOpen = true;
  }

  openEditModal(card: any): void {
    this.modalMode = 'edit';
    this.formCard = {
      _id: card._id,
      title: card.title,
      description: card.description || '',
      listId: card.listId
    };
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.isSaving = false;
  }

  saveCard(): void {
    if (!this.formCard.title.trim() || !this.formCard.listId || this.isSaving) return;
    this.isSaving = true;

    if (this.modalMode === 'create') {
      const targetList = this.boardLists.find(l => l._id === this.formCard.listId);
      const position = targetList ? targetList.cards.length : 0;

      this.kanbanService.createCard({
        title: this.formCard.title.trim(),
        description: this.formCard.description.trim(),
        listId: this.formCard.listId,
        position
      }).subscribe({
        next: (createdCard) => {
          if (targetList) {
            targetList.cards.push(createdCard);
          }
          this.closeModal();
          this.cdr.detectChanges();
        },
        error: () => {
          this.isSaving = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      this.kanbanService.updateCard(this.formCard._id, {
        title: this.formCard.title.trim(),
        description: this.formCard.description.trim(),
        listId: this.formCard.listId
      }).subscribe({
        next: (updatedCard) => {
          this.boardLists.forEach(list => {
            const idx = list.cards.findIndex((c: any) => c._id === updatedCard._id);
            if (idx !== -1) {
              if (list._id === updatedCard.listId) {
                list.cards[idx] = updatedCard;
              } else {
                list.cards.splice(idx, 1);
                const newList = this.boardLists.find(l => l._id === updatedCard.listId);
                if (newList) newList.cards.push(updatedCard);
              }
            }
          });
          this.closeModal();
          this.cdr.detectChanges();
        },
        error: () => {
          this.isSaving = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  openDeleteModal(card: any, list: any): void {
    this.cardToDelete = card;
    this.listOfCardToDelete = list;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal(): void {
    this.isDeleteModalOpen = false;
    this.cardToDelete = null;
    this.listOfCardToDelete = null;
  }

  confirmDelete(): void {
    if (!this.cardToDelete || this.isSaving) return;
    this.isSaving = true;

    this.kanbanService.deleteCard(this.cardToDelete._id).subscribe({
      next: () => {
        if (this.listOfCardToDelete) {
          this.listOfCardToDelete.cards = this.listOfCardToDelete.cards.filter(
            (c: any) => c._id !== this.cardToDelete._id
          );
        }
        this.isSaving = false;
        this.closeDeleteModal();
        this.cdr.detectChanges();
      },
      error: () => {
        this.isSaving = false;
        this.cdr.detectChanges();
      }
    });
  }

  drop(event: CdkDragDrop<any[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      event.container.data.forEach((card, index) => {
        this.kanbanService.updateCard(card._id, { position: index }).subscribe();
      });
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );

      const movedCard = event.container.data[event.currentIndex];
      const newListId = event.container.id;
      movedCard.listId = newListId;

      this.kanbanService.updateCard(movedCard._id, {
        listId: newListId,
        position: event.currentIndex
      }).subscribe();
    }
  }
}