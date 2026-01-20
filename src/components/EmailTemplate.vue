<template>
  <div>
    <el-form label-width="auto" style="max-width: 600px">
      <el-form-item label="Subject" label-position="right">
        <el-input v-model="subject" />
      </el-form-item>
      <el-form-item label="To" label-position="right">
        <el-input v-model="To" />
      </el-form-item>
      <el-form-item label="CC" label-position="right">
        <el-input
          v-model="CC"
          placeholder="maggie@aulfon.com,sophia@aulfon.com,ping.lee@aulfon.com"
        />
      </el-form-item>
      <el-form-item label="Content" label-position="right">
        <el-input type="textarea" autosize v-model="content" />
      </el-form-item>
      <el-button type="primary" @click="saveTemplate()"
        >Save template</el-button
      >
    </el-form>
  </div>
</template>
<script>
export default {
  data() {
    return {
      subject: "Retention Statement {date}",
      To: "",
      CC: "",
      content: `Hi {sub},\n\nPlease find the attached retention statement as of {date}.\nIf you have any questions, feel free to reach out to Maggie Wong at maggie@aulfon.com.\n\nThank you.`
    };
  },
  mounted() {
    this.saveTemplate();
  },
  methods: {
    saveTemplate() {
      const emailAddress = [];
      if (this.CC == "") {
      } else {
        const emailList = this.CC.split(",");
        emailList.forEach((e) => {
          emailAddress.push({
            emailAddress: {
              address: e
            }
          });
        });
      }
      const sendMailBody = {
        message: {
          subject: this.subject,
          body: {
            contentType: "Text",
            content: this.content
          },
          toRecipients: [],
          ccRecipients: emailAddress,
          attachments: []
        },
        saveToSentItems: "true"
      };
      this.$emit("fetchTemplate", sendMailBody);
    }
  }
};
</script>
