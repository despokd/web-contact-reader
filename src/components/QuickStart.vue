<template>
  <Alert>{{ $t("quickStart") }}</Alert>
  <Button variant="secondary">{{ $t("createContact") }}</Button>
  <Button variant="secondary">{{ $t("importVcf") }}</Button>
</template>

<script>
import { Alert, Button } from "@despokd/kd-design-system-vue";

export default {
  components: { Alert, Button },
};
</script>
