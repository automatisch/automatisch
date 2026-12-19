---
favicon: /favicons/tensorust.svg
items:
  - name: New public Instagram posts
    desc: Triggers on newly observed posts in a public profile sample.
  - name: New public LinkedIn jobs
    desc: Triggers on newly observed jobs in a public search sample.
---

<script setup>
  import CustomListing from '../../components/CustomListing.vue'
</script>

<CustomListing />

Each poll uses the [Tensorust public API](/apps/tensorust/connection). The result is a sample. A post or job that disappears between polls can be missed. Service rate limits apply.

## New public Instagram posts

Enter a public username, for example `nasa`. The trigger checks up to 12 visible posts. Each post includes its URL, date, likes and comments when available. Hidden counts remain null. A change in likes alone does not trigger a new event.

## New public LinkedIn jobs

Enter keywords and a location, up to 100 characters each. The trigger checks up to 10 listings and identifies them by job ID. Map the title, company name, location and URL to your next step. Salary is available only when disclosed.

For manual comparisons beyond a single search or profile, the [jobs](https://tools.tensorust.com/linkedin-jobs?channel=automatisch) and [posts](https://tools.tensorust.com/instagram-posts?channel=automatisch) tools offer separate paid comparisons. These do not change trigger limits.
