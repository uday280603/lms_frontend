import { Component, computed, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { Feature } from '../../model/about';

@Component({
  imports: [MatIcon, MatButtonModule, RouterLink],
  selector: 'app-about',
  styleUrl: './about.scss',
  templateUrl: './about.html',
})
export class About {


  // Features using signal
  features = signal<Feature[]>([
    {
      icon: 'school',
      title: 'Expert Learning',
      description: 'Learn from quality educational resources and experienced instructors.'
    },
    {
      icon: 'schedule',
      title: 'Flexible Learning',
      description: 'Access learning materials anytime and from anywhere.'
    },
    {
      icon: 'trending_up',
      title: 'Track Progress',
      description: 'Monitor your learning journey and improve your performance.'
    },
    {
      icon: 'workspace_premium',
      title: 'Skill Development',
      description: 'Build new skills and prepare yourself for future opportunities.'
    }
  ]);

  // Highlights using signal
  highlights = signal<string[]>([
    'Easy access to online courses',
    'Student-friendly learning dashboard',
    'Track course completion and progress',
    'Learn anytime, anywhere'
  ]);

  // Dynamic statistics
  stats = signal([
    { icon: 'groups', value: 10000, label: 'Happy Learners', suffix: '+' },
    { icon: 'menu_book', value: 500, label: 'Online Courses', suffix: '+' },
    { icon: 'star', value: 4.8, label: 'Student Rating', suffix: '/5' },
    { icon: 'public', value: 100, label: 'Accessible Anytime', suffix: '%' }
  ]);

  // Computed signal
  totalFeatures = computed(() => this.features().length);

  // Example signal update
  addFeature() {
    this.features.update(oldFeatures => [
      ...oldFeatures,
      {
        icon: 'lightbulb',
        title: 'Smart Learning',
        description: 'Discover a smarter way to learn.'
      }
    ]);
  }

}






