<template>
  <div class="mb-4">
    <el-button type="primary" class="btn btn-info" @click="onPickFile"
      >Upload</el-button
    >
    <input
      type="file"
      style="display: none"
      ref="fileInput"
      accept=".xlsx"
      @change="onFilePicked"
    />
  </div>
  <div class="demo-collapse margin-top">
    <el-descriptions :title="companyName">
      <el-descriptions-item label="Address">{{
        company.Address
      }}</el-descriptions-item>
      <el-descriptions-item label="Phone">{{
        company.Phone
      }}</el-descriptions-item>
    </el-descriptions>

    <el-descriptions
      ><el-descriptions-item label="Statement Date">
        <el-date-picker
          v-model="RetentionStatementDate"
          type="date"
          placeholder="Pick a day" /></el-descriptions-item
      ><el-descriptions-item label="">
        <el-button type="primary" @click="OutputRetentionStatementForAllSubs()"
          >Create Statements</el-button
        >
      </el-descriptions-item></el-descriptions
    >

    <el-descriptions title="Retention Trust Account Details">
      <el-descriptions-item label="Bank">{{
        this.company.RetentionTrustAccountDetails.Bank
      }}</el-descriptions-item>
      <el-descriptions-item label="Branch">{{
        this.company.RetentionTrustAccountDetails.Branch
      }}</el-descriptions-item>
      <el-descriptions-item label="Account Name"
        >{{ this.company.RetentionTrustAccountDetails.AccountName }}
      </el-descriptions-item>
      <el-descriptions-item label="Account Number">
        {{ this.company.RetentionTrustAccountDetails.AccountNumber }}
      </el-descriptions-item>
    </el-descriptions>
    <el-table :data="Contractors" style="width: 100%">
      <el-table-column type="expand">
        <template #default="props">
          <div>
            <el-descriptions class="margin-top" :column="2" border>
              <el-descriptions-item label="Project">{{
                props.row.Project
              }}</el-descriptions-item>
              <el-descriptions-item label="Account Code">{{
                props.row.AccountCode
              }}</el-descriptions-item>
              <el-descriptions-item label="Retentions" :span="2">
                <el-table :data="props.row.RetentionList" style="width: 100%">
                  <el-table-column
                    prop="ProjectCode"
                    label="Project Code"
                    width="180"
                  />
                  <el-table-column
                    prop="PCNumber"
                    label="PC Number"
                    width="180"
                  />
                  <el-table-column prop="PCDate" label="PC Date" />
                  <el-table-column
                    prop="RetentionHeldExGST"
                    label="Retention Held(Ex-GST)"
                  />
                  <el-table-column
                    prop="RetentionHeldIncGST"
                    label="Retention Held(Inc-GST)"
                  />
                </el-table>
              </el-descriptions-item>
              <el-descriptions-item label="Total ExGst">{{
                props.row.TotalExGst
              }}</el-descriptions-item>
              <el-descriptions-item label="Total IncGst">{{
                props.row.TotalIncGst
              }}</el-descriptions-item>
            </el-descriptions>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="Contractor" prop="SubContractor" />
      <el-table-column label="Email" prop="emailAddress" />
      <el-table-column label="Statement" prop="blobUrl">
        <template #default="scope">
          <div style="display: flex; align-items: center">
            <el-link :href="scope.row.blobUrl" target="_blank">{{
              scope.row.fileName
            }}</el-link>
          </div>
        </template></el-table-column
      ><el-table-column label="Send Statement" width="300">
        <template #default="scope">
          <el-button
            @click="sendStatement(scope.row)"
            type="success"
            size="small"
            >Send</el-button
          >
        </template>
      </el-table-column>
      <el-table-column label="Email Send" prop="sendResult" />
    </el-table>
  </div>
</template>
<script>
import readXlsxFile from "read-excel-file";
import { jsPDF } from "jspdf";
import AULogoPic from "../assets/AulfonLogo.png";
import AULetterhead from "../assets/AULFON-Letterhead.jpg";
import LFLetterhead from "../assets/LF-NI-Letterhead.jpg";
import NoticePic from "../assets/Notice.png";
import autoTable from "jspdf-autotable";
import graph from "../services/graph.js";
import { computed } from 'vue';

export default {
  props: ["contacts", "emailTemplate","companyName"],
  data() {
    return {
      sendMailBody: {},
      RetentionStatementDate: "",
      Contractors: [],
      RetentionStatement: {
        Project: "",
        AccountCode: "",
        SubContractor: "",
        Email: "",
        RetentionList: [],
        TotalExGst: "",
        TotalIncGst: ""
      }
    };
  },

  methods: {
    onPickFile() {
      this.$refs.fileInput.click();
    },
    onFilePicked(event) {
      let that = this;
      var reStart = /^Retention Money/;
      var reFinish = /^Total Retention Money/;
      const files = event.target.files;
      readXlsxFile(files[0], {
        sheet: 1,
        dateFormat: "d d/mm/yyyy"
      }).then((rows) => {
        let rowIndex = 0;
        let currentSub = { name: "", startRow: 0, finishRow: 0 };
        that.Contractors = [];
        rows.forEach((r) => {
          if (typeof r[0] == "string" && r[0] && r[0].match(reStart)) {
            //console.log(r[0]);
            let resubname = /\b[a-zA-Z0-9 ]+\b/g;
            that.RetentionStatement.SubContractor = r[0].match(resubname)[2];

            let _c = that.contacts.filter(function (c) {
              return c.contractor == r[0].match(resubname)[2];
            });
            that.RetentionStatement.Email =
              _c.length > 0 ? _c[0].emailAddress : "";

            that.RetentionStatement.Project = r[0].match(resubname)[1];
            (currentSub.name = r[0].match(resubname)[2]),
              (currentSub.startRow = rowIndex + 2);
          }
          if (typeof r[0] == "string" && r[0] && r[0].match(reFinish)) {
            currentSub.finishRow = rowIndex - 1;
            that.RetentionStatement.AccountCode = rows[rowIndex - 1][9];
            that.RetentionStatement.TotalExGst = r[6]
              .toFixed(2)
              .replace(/\d{1,3}(?=(\d{3})+(\.\d*)?$)/g, "$&,");
            that.RetentionStatement.TotalIncGst = r[7]
              .toFixed(2)
              .replace(/\d{1,3}(?=(\d{3})+(\.\d*)?$)/g, "$&,");
            //console.log(currentSub);
            that.RetentionStatement.RetentionList = [];
            for (let i = currentSub.startRow; i <= currentSub.finishRow; i++) {
              that.RetentionStatement.RetentionList.push(
                that.readAStatementRow(rows[i])
              );
            }
            let EmptyRS = {
              ProjectCode: "",
              PCNumber: "",
              PCDate: "",
              RetentionHeldExGST: "",
              RetentionHeldIncGST: ""
            };
            that.RetentionStatement.RetentionList.push(EmptyRS);
            that.RetentionStatement.RetentionList.push(EmptyRS);
            let TotalRS = {
              ProjectCode: "Total",
              PCNumber: "",
              PCDate: "",
              RetentionHeldExGST: that.RetentionStatement.TotalExGst,
              RetentionHeldIncGST: that.RetentionStatement.TotalIncGst
            };
            that.RetentionStatement.RetentionList.push(TotalRS);
            that.Contractors.push(that.RetentionStatement);
            that.RetentionStatement = {};
            //console.log(that.RetentionStatement);
          }
          rowIndex = rowIndex + 1;
        });
      });
    },
    readAStatementRow(row) {
      let RetentionList = {};
      RetentionList.ProjectCode = row[3].match(/\b[a-zA-Z]{3}[0-9 ]{3}\b/g)[0];
      RetentionList.PCNumber = row[3].match(/PC [0-9 ]+/g)[0];
      RetentionList.PCDate = row[0].toLocaleDateString("en-NZ");
      RetentionList.RetentionHeldExGST = parseFloat(row[5] - row[4])
        .toFixed(2)
        .replace(/\d{1,3}(?=(\d{3})+(\.\d*)?$)/g, "$&,");
      RetentionList.RetentionHeldIncGST = row[7]
        .toFixed(2)
        .replace(/\d{1,3}(?=(\d{3})+(\.\d*)?$)/g, "$&,");
      return RetentionList;
    },
    OutputRetentionStatement(rs) {
      if (this.RetentionStatementDate) {
        const doc = new jsPDF();
        var documentProperties = {
          title: `${this.companyName} retention statement`,
          subject: rs.SubContractor,
          author: this.companyName,
          keywords: this.RetentionStatementDate.toLocaleDateString("en-NZ"),
          creater: ""
        };
        doc.setDocumentProperties(documentProperties);
        doc.autoTable({
          margin: { top: 112, bottom: 15, left: 17, right: 17 },
          startY: 112,
          theme: "plain",
          tableLineWidth: 0.5,
          tableLineColor: 1,
          headStyles: {
            lineColor: 1,
            lineWidth: 0.5
          },
          columnStyles: {
            ProjectCode: {
              cellWidth: 34,
              halign: "center",
              lineColor: 1,
              lineWidth: 0.5
            },
            PCNumber: {
              cellWidth: 23,
              halign: "center",
              lineColor: 1,
              lineWidth: 0.5
            },
            PCDate: {
              cellWidth: 23,
              halign: "center",
              lineColor: 1,
              lineWidth: 0.5
            },
            RetentionHeldExGST: {
              cellWidth: 48,
              halign: "right",
              lineColor: 1,
              lineWidth: 0.5
            },
            RetentionHeldIncGST: {
              cellWidth: 48,
              halign: "right",
              lineColor: 1,
              lineWidth: 0.5
            }
          },
          columns: [
            {
              header: "Project Code",
              title: "ProjectCode",
              dataKey: "ProjectCode"
            },
            { header: "PC Number", title: "PCNumber", dataKey: "PCNumber" },
            { header: "PC Date", title: "PCDate", dataKey: "PCDate" },
            {
              header: "Retention Held (Ex-GST)",
              title: "RetentionHeldExGST",
              dataKey: "RetentionHeldExGST"
            },
            {
              header: "Retention Held (Inc-GST)",
              title: "RetentionHeldIncGST",
              dataKey: "RetentionHeldIncGST"
            }
          ],
          body: rs.RetentionList,
          rowPageBreak: "avoid",
          showHead: "everyPage",
          styles: { overflow: "linebreak" },
          didDrawPage: () => {
            // Header

            /*doc.setFont("helvetica");
            doc.text("Address:", 140.2, 18);
            doc.text("1/273 Neilson Street,", 140.2, 23);
            doc.text("Onehunga, Auckland 1061", 140.2, 28);
            doc.text("New Zealand", 140.2, 33);
            doc.text("Phone: 09-2650493", 140.2, 38);*/
            doc.setFontSize(11);

            doc.setFontSize(22);
            doc.setFont("Times", "Bold");
            doc.text("Retention Statement", 70, 51);
            doc.setFontSize(11);
            doc.setFont("helvetica", "Bold");
            doc.text(`Project: ${rs.Project}`, 17.27, 102);
            doc.text(`Account Code: ${rs.AccountCode}`, 17.27, 107);
            doc.text(`Subcontractor: ${rs.SubContractor}`, 17.27, 62, {
              maxWidth: 135
            });

            doc.text("Retention Trust Account Details:", 17.27, 72);
            doc.setFont("helvetica", "normal");
            doc.text("Bank:", 17.27, 77);
            doc.text(this.company.RetentionTrustAccountDetails.Bank, 52, 77);
            doc.text("Branch:", 17.27, 82);
            doc.text(this.company.RetentionTrustAccountDetails.Branch, 52, 82);
            doc.text("Account Name:", 17.27, 87);
            doc.text(this.company.RetentionTrustAccountDetails.AccountName, 52, 87);
            doc.text("Account Number:", 17.27, 92);
            doc.text(this.company.RetentionTrustAccountDetails.AccountNumber, 52, 92);
            var pageCount = +doc.internal.getNumberOfPages();
            doc.text(`Page: ${pageCount}`, 140.2, 67); //statement pages
            doc.text(
              `Statement Date: ${this.RetentionStatementDate.toLocaleDateString(
                "en-NZ"
              )}`,

              140.2,
              62
            ); //statement date
            doc.setFontSize(10);
          },
          willDrawPage: () => {
            if(this.companyName=="Livefirm"){
              doc.addImage(LFLetterhead, "JPG", 0, 0, 210, 297);
            }else{
              doc.addImage(AULetterhead, "JPG", 0, 0, 210, 297);
            }
          }
        });
        let NextStart = doc.lastAutoTable.finalY + 29;
        let endString =
          "This is a report on retention money witheld from you as party B under subpart 2A of the Construction Contracts Act 2002. You may inspect the accounts and records that section 18FC of that Act requires us to keep in relation to retention money withheld from you.";

        if (NextStart < 265) {
          doc.setFont("Arial", "italic");
          doc.setFontSize("11");
          doc.text(endString, 18, NextStart, { maxWidth: 177 });
        } else {
          doc.addPage();
          if(this.companyName=="Livefirm"){
              doc.addImage(LFLetterhead, "JPG", 0, 0, 210, 297);
            }else{
              doc.addImage(AULetterhead, "JPG", 0, 0, 210, 297);
            }
          //doc.setFont("Aptos Narrow");
          /*doc.setFontSize(11);
          doc.text("Address:", 140.2, 18);
          doc.text("1/273 Neilson Street,", 140.2, 23);
          doc.text("Onehunga, Auckland 1061", 140.2, 28);
          doc.text("New Zealand", 140.2, 33);
          doc.text("Phone: 09-2650493", 140.2, 38);*/

          doc.setFontSize(22);
          doc.setFont("times", "Bold");
          doc.text("Retention Statement", 70, 51);
          doc.setFontSize(11);
          doc.setFont("helvetica", "Bold");

          doc.text(`Subcontractor: ${rs.SubContractor}`, 17.27, 62, {
            maxWidth: 135
          });
          doc.text(`Project: ${rs.Project}`, 17.27, 102);
          doc.text(`Account Code: ${rs.AccountCode}`, 17.27, 107);

          doc.text("Retention Trust Account Details:", 17.27, 72);
          doc.setFont("helvetica", "normal");
          doc.text("Bank:", 17.27, 77);
          doc.text(this.company.RetentionTrustAccountDetails.Bank, 52, 77);
          doc.text("Branch:", 17.27, 82);
          doc.text(this.company.RetentionTrustAccountDetails.Branch, 52, 82);
          doc.text("Account Name:", 17.27, 87);
          doc.text(this.company.RetentionTrustAccountDetails.AccountName, 52, 87);
          doc.text("Account Number:", 17.27, 92);
          doc.text(this.company.RetentionTrustAccountDetails.AccountNumber, 52, 92);
          var pageCount = +doc.internal.getNumberOfPages();
          doc.text(`Page: ${pageCount}`, 140.2, 67); //statement pages
          doc.text(
            `Statement Date: ${this.RetentionStatementDate.toLocaleDateString(
              "en-NZ"
            )}`,

            140.2,
            62
          ); //statement date
          doc.setFontSize(10);
          doc.setFont("Arial", "italic");
          doc.setFontSize("11");
          doc.text(endString, 18, 127, { maxWidth: 177 });
        }

        return doc.output("blob");
      } else {
        this.$alert("Please select Statement Date", "Notice", {
          confirmButtonText: "Confirm",
          callback: () => {}
        });
      }
    },
    async blobToBase64(blob) {
      return new Promise((resolve, _) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      });
    },
    async OutputRetentionStatementForAllSubs() {
      if (this.RetentionStatementDate) {
        if (this.Contractors.length > 0) {
          this.Contractors.map(async (c) => {
            let blob = this.OutputRetentionStatement(c);
            var fileName = `${this.companyName} retention statement - ${
              c.SubContractor
            } - ${this.RetentionStatementDate.toLocaleDateString("en-NZ")}.pdf`;
            c.fileName = fileName;
            c.sendResult = "No";
            c.blobUrl = URL.createObjectURL(blob);
            var fileinBase64 = await this.blobToBase64(blob);
            c.file = fileinBase64;
            if (
              this.contacts.filter((sb) => {
                return sb.contractor == c.SubContractor;
              }).length > 0
            ) {
              c.emailAddress = this.contacts.filter((sb) => {
                return sb.contractor == c.SubContractor;
              })[0].email;
            }
            return c;
          });
        } else {
          this.$alert("Please upload Statement file", "Notice", {
            confirmButtonText: "Confirm",
            callback: () => {}
          });
        }
      } else {
        this.$alert("Please select Statement Date", "Notice", {
          confirmButtonText: "Confirm",
          callback: () => {}
        });
      }
    },
    async sendStatement(scopeRow) {
      this.setSendMailBody(scopeRow);
      try {
        let emailResult = await graph.sendEmail(this.sendMailBody);
        //console.log(emailResult);
        if (emailResult.status == 202) {
          scopeRow.sendResult = "sent";
        }
        return emailResult;
      } catch (err) {
        return err;
      }
    },

    setSendMailBody(contractor) {
      const Base64String = contractor.file.split("base64,")[1];
      this.sendMailBody = {};
      this.sendMailBody = JSON.parse(JSON.stringify(this.emailTemplate));
      this.sendMailBody.message.toRecipients.push({
        emailAddress: {
          address: contractor.emailAddress
        }
      });
      const temp_subject = this.sendMailBody.message.subject;
      this.sendMailBody.message.subject = temp_subject.replace(
        "{date}",
        this.RetentionStatementDate.toLocaleDateString("en-NZ")
      );
      const temp_content = this.sendMailBody.message.body.content;
      this.sendMailBody.message.body.content = temp_content
        .replace("{sub}", contractor.SubContractor)
        .replace(
          "{date}",
          this.RetentionStatementDate.toLocaleDateString("en-NZ")
        );

      this.sendMailBody.message.attachments.push({
        "@odata.type": "#microsoft.graph.fileAttachment",
        name: contractor.fileName,
        ContentBytes: Base64String,
        contentType: "application/pdf"
      });
    }
  },
  computed : {
    company() {
      return this.companyName=="Livefirm" ? {Address: "1/273 Neilson Street Onehunga Auckland 1061",Phone:" 09-2650493", RetentionTrustAccountDetails:{
        Bank: "ASB",
        Branch: "East Auckland Regional Centre",
        AccountName: "Livefirm Construction Retention",
        AccountNumber: "12-3110-0088377-37"
      }}:{Address: "1/273 Neilson Street Onehunga Auckland 1061",
        Phone: " 09-2650493",RetentionTrustAccountDetails:{
        Bank: "ASB",
        Branch: "East Auckland Regional Centre",
        AccountName: "Aulfon Construction Retention",
        AccountNumber: "12-3678-0000542-51"
      }};
    },
  }
};
</script>
<style scoped>
.el-descriptions {
  margin-top: 20px;
}
.cell-item {
  display: flex;
  align-items: center;
}
.margin-top {
  margin-top: 20px;
}
</style>
