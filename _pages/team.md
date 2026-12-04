---
layout: page
title: team
permalink: /team/
description: My current and former research team
nav: true
nav_order: 3
---

{%- assign all = site.data.alumni -%}
{%- assign currents = all | where: "current", true | sort: "name" -%}
{%- assign alumni = all | where_exp: "p", "p.current != true" | sort: "year" | reverse -%}

<style>
  .team-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
  }
  @media (max-width: 599.98px) {
    .team-grid {
      grid-template-columns: 1fr;
    }
  }
</style>

<h3 style="margin-top: 2rem; margin-bottom: 1.5rem; font-size: 1.4rem;">Current Members</h3>

<div class="container px-0 team-grid">
  {% for person in currents %}
    {% include alumni-card.liquid person=person %}
  {% endfor %}
</div>

<h3 style="margin-top: 3rem; margin-bottom: 1.5rem; font-size: 1.4rem;">Alumni</h3>

<div class="container px-0 team-grid">
  {% for person in alumni %}
    {% include alumni-card.liquid person=person %}
  {% endfor %}
</div>
