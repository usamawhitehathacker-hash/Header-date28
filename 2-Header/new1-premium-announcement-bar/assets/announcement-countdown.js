class AnnouncementCountdown extends HTMLElement {
  constructor() {
    super();
    this.interval = null;
  }

  connectedCallback() {
    this.timerEl = this.querySelector('[data-countdown-timer]');
    if (!this.timerEl) return;

    this.endDate = this.parseEndDate(this.dataset.endDate);
    this.expiredMessage = this.dataset.expiredMessage || this.dataset.labelExpired || '';
    this.separator = this.dataset.separator || ':';
    this.showLabels = this.dataset.showLabels === 'true';
    this.hideWhenExpired = this.dataset.hideWhenExpired === 'true';
    this.labels = {
      days: this.dataset.labelDays || 'days',
      hours: this.dataset.labelHours || 'hours',
      minutes: this.dataset.labelMinutes || 'minutes',
      seconds: this.dataset.labelSeconds || 'seconds'
    };

    this.updateCountdown();
    this.interval = setInterval(() => this.updateCountdown(), 1000);
  }

  disconnectedCallback() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  parseEndDate(dateStr) {
    if (!dateStr) return null;
    const trimmed = dateStr.trim();
    // Support YYYY-MM-DDTHH:MM and YYYY-MM-DD HH:MM formats
    const normalized = trimmed.replace('T', ' ');
    const parts = normalized.split(' ');
    const dateParts = parts[0].split('-');
    const year = parseInt(dateParts[0], 10);
    const month = parseInt(dateParts[1], 10) - 1;
    const day = parseInt(dateParts[2], 10);
    let hours = 0;
    let minutes = 0;

    if (parts.length > 1) {
      const timeParts = parts[1].split(':');
      hours = parseInt(timeParts[0], 10) || 0;
      minutes = parseInt(timeParts[1], 10) || 0;
    }

    return new Date(year, month, day, hours, minutes, 0);
  }

  updateCountdown() {
    if (!this.endDate || !this.timerEl) return;

    const now = new Date();
    const diff = this.endDate - now;

    if (diff <= 0) {
      this.handleExpired();
      return;
    }

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    this.timerEl.innerHTML = this.buildTimerHTML(days, hours, minutes, seconds);
  }

  buildTimerHTML(days, hours, minutes, seconds) {
    const pad = (n) => n < 10 ? '0' + n : String(n);
    const sep = this.separator;
    const units = [
      { value: pad(days), label: this.labels.days },
      { value: pad(hours), label: this.labels.hours },
      { value: pad(minutes), label: this.labels.minutes },
      { value: pad(seconds), label: this.labels.seconds }
    ];

    return units.map((unit, index) => {
      let html = '<span class="sab-countdown__unit">';
      html += `<span class="sab-countdown__number">${unit.value}</span>`;
      if (this.showLabels) {
        html += `<span class="sab-countdown__label">${unit.label}</span>`;
      }
      html += '</span>';
      if (index < units.length - 1) {
        html += `<span class="sab-countdown__separator">${sep}</span>`;
      }
      return html;
    }).join('');
  }

  handleExpired() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }

    if (this.hideWhenExpired) {
      const wrapper = this.closest('.sab-wrapper');
      if (wrapper) {
        wrapper.classList.add('sab-hidden');
      }
    } else if (this.timerEl) {
      this.timerEl.innerHTML = `<span class="sab-countdown__expired">${this.expiredMessage}</span>`;
    }
  }
}

if (!customElements.get('announcement-countdown')) {
  customElements.define('announcement-countdown', AnnouncementCountdown);
}
