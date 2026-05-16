<template>
  <section class="app-footer">
    <footer class="footer footer-responsive">
      <div class="container-fluid footer-inner">
        <span class="footer-copyright">
          Akasi Group SARL
          <span class="footer-year">@{{ currentYear }}</span> all right reserved
        </span>
        <span class="footer-brand">
          <a href="/" target="_blank" class="footer-link">
            <span style="color:#011c61;">Med</span><span style="color:#fb0205;">Key</span>
          </a>
        </span>
      </div>
    </footer>
  </section>
</template>

<script>
export default {
  name: "app-footer",
  data() {
    return {
      currentYear: null,
    };
  },
  mounted() {
    const date = new Date();
    this.currentYear = date.getFullYear();
  },
};
</script>

<style scoped>
/* Rester toujours sous les modals (DME, etc.) */
.app-footer {
  position: relative;
  z-index: 0 !important;
}
.footer {
  background-color: rgb(219, 222, 225);
}

.footer-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5rem 1rem;
  padding: 0.75rem 1rem;
  text-align: center;
}

.footer-copyright {
  color: #212529;
  font-weight: bold;
  font-size: 0.875rem;
}

.footer-year {
  color: var(--clr-main, #011c61);
}

.footer-brand {
  flex-shrink: 0;
}

.footer-link {
  text-decoration: none !important;
  font-weight: bold;
}

@media (min-width: 576px) {
  .footer-inner {
    justify-content: space-between;
    text-align: left;
    padding: 0.75rem 1.5rem;
  }

  .footer-copyright {
    font-size: 1rem;
  }
}

@media (max-width: 575.98px) {
  .footer-inner {
    flex-direction: column;
  }
}
</style>
