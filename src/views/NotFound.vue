<template>
  <ErrorPage :heading="$t('pages.NotFound')">
    <p>{{ $t("notFound.text") }}</p>
    <template #actions>
      <Button :href="$router.resolve({ name: 'Contacts' }).href">{{
        $t("notFound.home")
      }}</Button>
    </template>
  </ErrorPage>
</template>

<script>
import { Button, ErrorPage } from "@despokd/kd-design-system-vue";

export default {
  components: { Button, ErrorPage },
};
</script>
