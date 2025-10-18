import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  Mail, 
  X, 
  Plus, 
  Send, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  CreditCard,
  DollarSign
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';

interface Recipient {
  vendorName: string;
  email: string;
}

interface PaymentDetails {
  cardNumber: string;
  cardName: string;
  expiryDate: string;
  cvv: string;
  paymentMethod: string;
}

interface SendFormRequestProps {
  formType: string;
  onClose?: () => void;
}

export function SendFormRequest({ formType, onClose }: SendFormRequestProps) {
  const [recipients, setRecipients] = useState<Recipient[]>([{ vendorName: '', email: '' }]);
  const [requirePayment, setRequirePayment] = useState<boolean>(true);
  const [paymentDetails, setPaymentDetails] = useState<PaymentDetails>({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
    paymentMethod: 'credit_card'
  });
  const [sending, setSending] = useState(false);
  const [response, setResponse] = useState<{
    success: boolean;
    message: string;
    sentTo?: string[];
  } | null>(null);

  const addRecipient = () => {
    setRecipients([...recipients, { vendorName: '', email: '' }]);
  };

  const removeRecipient = (index: number) => {
    if (recipients.length > 1) {
      setRecipients(recipients.filter((_, i) => i !== index));
    }
  };

  const updateRecipient = (index: number, field: keyof Recipient, value: string) => {
    const updated = [...recipients];
    updated[index][field] = value;
    setRecipients(updated);
  };

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePaymentDetails = (): boolean => {
    if (!requirePayment) return true;
    
    const { cardNumber, cardName, expiryDate, cvv } = paymentDetails;
    
    if (!cardNumber || !cardName || !expiryDate || !cvv) {
      setResponse({
        success: false,
        message: 'Please fill in all payment details'
      });
      return false;
    }
    
    // Basic validation for card number (16 digits)
    if (!/^\d{16}$/.test(cardNumber.replace(/\s/g, ''))) {
      setResponse({
        success: false,
        message: 'Please enter a valid 16-digit card number'
      });
      return false;
    }
    
    // Basic validation for CVV (3-4 digits)
    if (!/^\d{3,4}$/.test(cvv)) {
      setResponse({
        success: false,
        message: 'Please enter a valid CVV (3-4 digits)'
      });
      return false;
    }
    
    // Basic validation for expiry date (MM/YY)
    if (!/^(0[1-9]|1[0-2])\/([0-9]{2})$/.test(expiryDate)) {
      setResponse({
        success: false,
        message: 'Please enter a valid expiry date (MM/YY)'
      });
      return false;
    }
    
    return true;
  };

  const handlePaymentDetailsChange = (field: keyof PaymentDetails, value: string) => {
    setPaymentDetails(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSend = async () => {
    // Validate all emails
    const invalidEmails = recipients.filter(r => r.email && !validateEmail(r.email));
    if (invalidEmails.length > 0) {
      setResponse({
        success: false,
        message: 'Please enter valid email addresses for all recipients'
      });
      return;
    }

    // Check for empty emails
    const emptyEmails = recipients.filter(r => !r.email);
    if (emptyEmails.length > 0) {
      setResponse({
        success: false,
        message: 'Please enter email addresses for all recipients'
      });
      return;
    }

    // Validate payment details if payment is required
    if (requirePayment && !validatePaymentDetails()) {
      return;
    }

    setSending(true);
    setResponse(null);

    try {
      // Simulate API call - Replace with actual API endpoint
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Mock successful response
      const sentEmails = recipients.map(r => r.email);
      
      // Prepare request data
      const requestData = {
        formType,
        recipients: recipients.map(r => ({
          vendorName: r.vendorName,
          email: r.email
        })),
        payment: requirePayment ? {
          required: true,
          details: {
            ...paymentDetails,
            // Mask sensitive data in the response for display
            cardNumber: `•••• •••• •••• ${paymentDetails.cardNumber.slice(-4)}`,
            cvv: '•••'
          }
        } : {
          required: false
        }
      };
      
      console.log('Sending form request with data:', requestData);
      
      setResponse({
        success: true,
        message: `Form request sent successfully to ${sentEmails.length} recipient${sentEmails.length > 1 ? 's' : ''}${requirePayment ? ' (Payment Required)' : ''}`,
        sentTo: sentEmails
      });

      // TODO: Implement actual API call
      // const response = await fetch('/api/forms/send-request', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     formType,
      //     recipients: recipients.map(r => ({
      //       vendorName: r.vendorName,
      //       email: r.email
      //     }))
      //   })
      // });
      // const data = await response.json();
      // setResponse(data);

    } catch (error) {
      setResponse({
        success: false,
        message: 'Failed to send form request. Please try again.'
      });
    } finally {
      setSending(false);
    }
  };

  const handleCancel = () => {
    setRecipients([{ vendorName: '', email: '' }]);
    setResponse(null);
    if (onClose) onClose();
  };

  return (
    <Card className="border-blue-200">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl flex items-center gap-2">
              <Mail className="h-5 w-5 text-blue-600" />
              Send {formType} Request
            </CardTitle>
            <CardDescription className="mt-1">
              Send form requests to vendors or contractors via email
            </CardDescription>
          </div>
          {onClose && (
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* Recipients Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-base font-semibold">Recipients</Label>
            <Badge variant="secondary" className="bg-blue-50 text-blue-700">
              {recipients.length} recipient{recipients.length > 1 ? 's' : ''}
            </Badge>
          </div>

          {recipients.map((recipient, index) => (
            <Card key={index} className="border-gray-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`vendor-${index}`}>
                        Vendor Name (Optional)
                      </Label>
                      <Input
                        id={`vendor-${index}`}
                        value={recipient.vendorName}
                        onChange={(e) => updateRecipient(index, 'vendorName', e.target.value)}
                        placeholder="Vendor Name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`email-${index}`}>
                        Email <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id={`email-${index}`}
                        type="email"
                        value={recipient.email}
                        onChange={(e) => updateRecipient(index, 'email', e.target.value)}
                        placeholder="Type Email here (abc@gmail.com)"
                        className={recipient.email && !validateEmail(recipient.email) ? 'border-red-500' : ''}
                      />
                      {recipient.email && !validateEmail(recipient.email) && (
                        <p className="text-xs text-red-500 flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          Invalid email format
                        </p>
                      )}
                    </div>
                  </div>
                  {recipients.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeRecipient(index)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

          <Button
            variant="outline"
            onClick={addRecipient}
            className="w-full gap-2 border-dashed border-2 hover:border-blue-400 hover:bg-blue-50"
          >
            <Plus className="h-4 w-4" />
            Add More
          </Button>
        </div>

        {/* Payment Toggle */}
        <div className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-amber-600" />
              <Label className="text-sm font-medium">Require Payment</Label>
            </div>
            <p className="text-xs text-gray-500">
              {requirePayment 
                ? 'Recipients will be required to make a payment to access the form.' 
                : 'No payment will be required to access the form.'}
            </p>
          </div>
          <Switch 
            checked={requirePayment} 
            onCheckedChange={setRequirePayment}
            className="data-[state=checked]:bg-blue-600"
          />
        </div>

        {/* Payment Details Section */}
        {requirePayment && (
          <div className="space-y-4 p-4 border rounded-lg bg-white">
            <div className="flex items-center gap-2 text-amber-600">
              <CreditCard className="h-4 w-4" />
              <h3 className="font-medium">Payment Information</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cardName">Name on Card</Label>
                <Input
                  id="cardName"
                  placeholder="John Doe"
                  value={paymentDetails.cardName}
                  onChange={(e) => handlePaymentDetailsChange('cardName', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cardNumber">Card Number</Label>
                <Input
                  id="cardNumber"
                  placeholder="1234 5678 9012 3456"
                  value={paymentDetails.cardNumber}
                  onChange={(e) => handlePaymentDetailsChange('cardNumber', e.target.value.replace(/\D/g, ''))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expiryDate">Expiry Date (MM/YY)</Label>
                <Input
                  id="expiryDate"
                  placeholder="MM/YY"
                  value={paymentDetails.expiryDate}
                  onChange={(e) => {
                    let value = e.target.value;
                    // Auto-format as MM/YY
                    if (value.length === 2 && !paymentDetails.expiryDate.includes('/')) {
                      value += '/';
                    }
                    handlePaymentDetailsChange('expiryDate', value);
                  }}
                  maxLength={5}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cvv">CVV</Label>
                <Input
                  id="cvv"
                  placeholder="123"
                  type="password"
                  value={paymentDetails.cvv}
                  onChange={(e) => handlePaymentDetailsChange('cvv', e.target.value.replace(/\D/g, ''))}
                  maxLength={4}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="paymentMethod">Payment Method</Label>
                <select
                  id="paymentMethod"
                  value={paymentDetails.paymentMethod}
                  onChange={(e) => handlePaymentDetailsChange('paymentMethod', e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="credit_card">Credit Card</option>
                  <option value="debit_card">Debit Card</option>
                  <option value="paypal">PayPal</option>
                  <option value="bank_transfer">Bank Transfer</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Response Message */}
        {response && (
          <Alert className={response.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}>
            <div className="flex items-start gap-2">
              {response.success ? (
                <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
              )}
              <div className="flex-1">
                <AlertDescription className={response.success ? 'text-green-800' : 'text-red-800'}>
                  <p className="font-semibold mb-1">{response.message}</p>
                  {response.success && response.sentTo && (
                    <div className="mt-2">
                      <p className="text-sm font-medium mb-1">Sent to:</p>
                      <div className="flex flex-wrap gap-2">
                        {response.sentTo.map((email, idx) => (
                          <Badge key={idx} variant="secondary" className="bg-green-100 text-green-800">
                            {email}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </AlertDescription>
              </div>
            </div>
          </Alert>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t">
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={sending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSend}
            disabled={sending}
            className="bg-blue-600 hover:bg-blue-700 text-white gap-2 min-w-[120px]"
          >
            {sending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Send
              </>
            )}
          </Button>
        </div>

        {/* Info */}
        <Alert className="bg-blue-50 border-blue-200">
          <Mail className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800 text-sm">
            Recipients will receive an email with a link to fill out the {formType} form. 
            {requirePayment ? (
              <span> They will be required to make a payment before accessing the form.</span>
            ) : (
              <span> They can complete it online and submit it back to you.</span>
            )}
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
